import ExpoModulesCore
import Foundation
import Metal
import SceneKit
import UIKit
import CoreText
import simd

private let appGroup = Bundle.main.bundleIdentifier == "app.v1ce.designtest" ? "group.app.v1ce.designtest" : "group.app.v1ce"
private let ownerSnapshotPattern = "^v1ce-coin-3d-([a-f0-9]{16}|[a-f0-9]{32})-(front|back|large-back)\\.png$"

private struct CoinRequest: Codable {
  let displayName: String
  let milestone: String
  let coinMotto: String
  let selections: [String]
  let color: String
  let borderColor: String?
  let numberColor: String?
  let showBorder: Bool?
  let snapshotKey: String?
  let widgetRevision: String?
  let ownerSnapshotGeneration: String?
  let hideDefaultFreeFrom: Bool?
  var resolvedBorderColor: UIColor { UIColor(hex: borderColor?.isEmpty == false ? borderColor! : "#FFFFFF") }
  var resolvedNumberColor: UIColor { UIColor(hex: numberColor?.isEmpty == false ? numberColor! : "#FFFFFF") }
  var hasBorder: Bool { showBorder ?? true }
  let numberStyle: String
  // Blackletter stays on the milestone and name. At widget size, the smaller
  // lines on the reverse need simpler letterforms to remain readable.
  var reverseDetailFont: String {
    widgetRevision != nil && numberStyle == "unifrakturmaguntia" ? "roboto" : numberStyle
  }
  let showBack: Bool
  let width: CGFloat
  let height: CGFloat
}

final class V1CECoinView: ExpoView, SCNSceneRendererDelegate {
  private let sceneView = SCNView()
  private var request: CoinRequest?

  required init(appContext: AppContext? = nil) {
    super.init(appContext: appContext)
    sceneView.backgroundColor = .clear
    sceneView.allowsCameraControl = true
    sceneView.autoenablesDefaultLighting = false
    sceneView.delegate = self
    addSubview(sceneView)
  }

  override func layoutSubviews() {
    super.layoutSubviews()
    sceneView.frame = bounds
  }

  func renderer(_ renderer: SCNSceneRenderer, didApplyConstraintsAtTime time: TimeInterval) {
    guard let scene = renderer.scene, let camera = renderer.pointOfView else { return }
    V1CECoinSceneFactory.followCamera(in: scene, worldTransform: camera.presentation.simdWorldTransform)
  }

  fileprivate func update(request: CoinRequest) {
    let wasBack = self.request?.showBack ?? request.showBack
    // Camera control can orbit the front before a flip. Keep that world-space
    // viewing angle when rebuilding the personalized scene, so the reverse
    // reflects the same studio lights instead of jumping to a fresh camera.
    let currentCamera = sceneView.pointOfView.map { source -> SCNNode in
      let camera = source.clone()
      camera.simdTransform = source.simdWorldTransform
      return camera
    }
    self.request = request
    sceneView.scene = V1CECoinSceneFactory.makeScene(request: request)
    sceneView.pointOfView = currentCamera ?? V1CECoinSceneFactory.camera()
    if let scene = sceneView.scene, let camera = sceneView.pointOfView {
      V1CECoinSceneFactory.followCamera(in: scene, worldTransform: camera.simdWorldTransform)
    }
    if wasBack != request.showBack, let coin = sceneView.scene?.rootNode.childNode(withName: "v1ce_coin", recursively: true) {
      coin.eulerAngles.y = wasBack ? .pi : 0
      coin.runAction(SCNAction.rotateBy(x: 0, y: request.showBack ? .pi : -.pi, z: 0, duration: 0.52))
    }
  }
}

private enum V1CECoinSceneFactory {
  private static let masterAssetName = "v1ce_coin_master"
  private static let studioRigName = "v1ce_viewer_studio"
  private static let referenceCameraInverse = simd_inverse(camera().simdWorldTransform)

  static func followCamera(in scene: SCNScene, worldTransform: simd_float4x4) {
    guard let rig = scene.rootNode.childNode(withName: studioRigName, recursively: false) else { return }
    // Preserve the approved light positions at the default camera, and move
    // the studio with an orbiting camera so either viewer-facing side is lit.
    let target = worldTransform * referenceCameraInverse
    let current = rig.simdTransform
    let delta = simd_length_squared(current.columns.0 - target.columns.0)
      + simd_length_squared(current.columns.1 - target.columns.1)
      + simd_length_squared(current.columns.2 - target.columns.2)
      + simd_length_squared(current.columns.3 - target.columns.3)
    if delta > 1e-10 { rig.simdTransform = target }
  }

  // Exported by tools/blender/create_coin_lighting_baseline.py. OBJ preserves
  // geometry, not the Blender studio, so both renderers read the same profile.
  private struct StudioLight: Decodable {
    let name: String
    let position: [Float]
    let size: [Float]
    let intensity: CGFloat
  }
  private struct StudioProfile: Decodable {
    let version: Int
    let name: String
    let ambientIntensity: CGFloat
    let faceRoughness: CGFloat
    let faceMetalness: CGFloat
    let rimRoughness: CGFloat
    let rimMetalness: CGFloat
    let lights: [StudioLight]
  }
  private static let studio: StudioProfile? = {
    guard let url = Bundle.main.url(forResource: "v1ce_coin_lighting", withExtension: "json"),
          let data = try? Data(contentsOf: url),
          let profile = try? JSONDecoder().decode(StudioProfile.self, from: data),
          profile.version == 1, profile.lights.count == 3,
          profile.lights.allSatisfy({ $0.position.count == 3 && $0.size.count == 2 }) else {
      NSLog("V1CE studio profile missing/invalid; preserving legacy lighting")
      return nil
    }
    NSLog("V1CE studio profile loaded: %@", profile.name)
    return profile
  }()

  static func makeScene(request: CoinRequest) -> SCNScene {
    let scene: SCNScene
    if let master = loadMasterScene() {
      scene = personalizedScene(from: master, request: request)
    } else {
      scene = proceduralFallbackScene(request: request)
    }
    // Explicit lights also apply to off-screen widget snapshots.
    let rig = SCNNode()
    rig.name = studioRigName
    scene.rootNode.addChildNode(rig)
    let ambient = SCNNode()
    ambient.light = SCNLight()
    ambient.light?.type = .ambient
    ambient.light?.intensity = studio?.ambientIntensity ?? 350
    scene.rootNode.addChildNode(ambient)
    if let studio = studio {
      for source in studio.lights {
        let node = SCNNode()
        let light = SCNLight()
        light.type = .area
        light.drawsArea = false
        light.intensity = source.intensity
        light.areaExtents = SIMD3<Float>(source.size[0], source.size[1], 0)
        light.color = UIColor.white
        node.name = source.name
        node.light = light
        node.position = SCNVector3(source.position[0], source.position[1], source.position[2])
        node.look(at: SCNVector3Zero)
        rig.addChildNode(node)
      }
      return scene
    }
    let key = SCNNode()
    key.light = SCNLight()
    key.light?.type = .omni
    key.light?.intensity = 650
    key.position = SCNVector3(2, 3, 5)
    rig.addChildNode(key)
    return scene
  }

  private static func loadMasterScene() -> SCNScene? {
    guard let url = Bundle.main.url(forResource: masterAssetName, withExtension: "obj") else { return nil }
    return try? SCNScene(url: url, options: [.checkConsistency: true, .assetDirectoryURLs: [url.deletingLastPathComponent()], .overrideAssetURLs: true])
  }

  private static func personalizedScene(from master: SCNScene, request: CoinRequest) -> SCNScene {
    let scene = master
    let asset = SCNNode()
    asset.name = "v1ce_master_asset"
    for child in scene.rootNode.childNodes { asset.addChildNode(child) }
    // The OBJ export has its face normal along +Y; SceneKit's camera looks down Z.
    asset.eulerAngles.x = .pi / 2
    // Normalize legacy OBJ ambient/specular values without changing the master.
    asset.enumerateChildNodes { node, _ in
      guard let geometry = node.geometry else { return }
      geometry.materials = geometry.materials.map { imported in
        // SceneKit imports this OBJ as a multi-material geometry, so hide only
        // the legacy back lettering's material rather than its containing node.
        if imported.name == "lettering_relief" {
          let hidden = SCNMaterial()
          hidden.name = imported.name
          hidden.diffuse.contents = UIColor.clear
          hidden.transparency = 0
          hidden.writesToDepthBuffer = false
          return hidden
        }
        if imported.name == "approved_v1ce_wordmark",
           let path = Bundle.main.path(forResource: "v1ce-wordmark-approved", ofType: "png"),
           let logo = UIImage(contentsOfFile: path) { return imageMaterial(wordmarkWithVBacking(logo)) }
        let color: UIColor
        switch imported.name {
        case "coin_face": color = UIColor(hex: request.color)
        case "coin_rim": color = request.hasBorder ? request.resolvedBorderColor : UIColor(hex: request.color)
        default: color = request.resolvedNumberColor
        }
        let colored = surfaceMaterial(color, rim: imported.name == "coin_rim"); colored.name = imported.name; return colored
      }
    }
    let coin = SCNNode()
    coin.name = "v1ce_coin"
    coin.addChildNode(asset)
    // Replace the master asset's tiny back lettering with readable dynamic
    // typography while preserving every other canonical mesh and material.
    asset.childNode(withName: "back_free_from", recursively: true)?.isHidden = true
    scene.rootNode.addChildNode(coin)
    coin.eulerAngles.y = request.showBack ? .pi : 0
    addText(request.milestone, at: SCNVector3(0, -0.01, 0.16), to: coin, color: request.resolvedNumberColor, size: 0.288, fontIdentifier: request.numberStyle)
    addStackedName(request.displayName, back: false, hasMotto: false, depth: 0.16, to: coin, color: request.resolvedNumberColor, fontIdentifier: request.numberStyle)
    let back = SCNNode()
    back.eulerAngles.y = .pi
    coin.addChildNode(back)
    let backName = String(request.displayName.uppercased().prefix(20))
    let backMotto = String(request.coinMotto.prefix(20))
    addStackedName(backName, back: true, hasMotto: !backMotto.isEmpty, depth: 0.18, to: back, color: request.resolvedNumberColor, fontIdentifier: request.numberStyle)
    addText(backMotto, at: SCNVector3(0, 0.29, 0.18), to: back, color: request.resolvedNumberColor, size: fittedTextSize(backMotto, preferred: 0.19, targetCharacters: 14, minimum: 0.15), fontIdentifier: request.reverseDetailFont)
    if request.hideDefaultFreeFrom != true {
      addText("FREE FROM", at: SCNVector3(0, 0.02, 0.18), to: back, color: request.resolvedNumberColor, size: 0.17, fontIdentifier: request.reverseDetailFont)
    }
    for (index, value) in request.selections.prefix(3).enumerated() {
      let doc = String(value.uppercased().prefix(18))
      addText(doc, at: SCNVector3(0, -0.25 - Float(index) * 0.16, 0.18), to: back, color: request.resolvedNumberColor, size: fittedTextSize(doc, preferred: 0.17, targetCharacters: 10, minimum: 0.12), fontIdentifier: request.reverseDetailFont)
    }
    return scene
  }

  private static func proceduralFallbackScene(request: CoinRequest) -> SCNScene {
    let scene = SCNScene()
    let root = scene.rootNode
    let color = UIColor(hex: request.color)
    let relief = request.resolvedNumberColor
    let coin = SCNNode()
    coin.name = "v1ce_coin"
    let body = SCNCylinder(radius: 1, height: 0.18)
    body.radialSegmentCount = 128
    body.firstMaterial = surfaceMaterial(color)
    let bodyNode = SCNNode(geometry: body)
    bodyNode.eulerAngles.x = .pi / 2
    coin.addChildNode(bodyNode)
    coin.eulerAngles.y = request.showBack ? .pi : 0
    root.addChildNode(coin)

    let rim = SCNTorus(ringRadius: 0.87, pipeRadius: 0.075)
    rim.ringSegmentCount = 128
    rim.firstMaterial = surfaceMaterial(request.resolvedBorderColor, rim: true)
    let rimNode = SCNNode(geometry: rim)
    rimNode.eulerAngles.x = .pi / 2
    rimNode.position.z = 0.105
    rimNode.isHidden = !request.hasBorder
    coin.addChildNode(rimNode)

    if let logoPath = Bundle.main.path(forResource: "v1ce-wordmark-approved", ofType: "png"), let logo = UIImage(contentsOfFile: logoPath) {
      let plane = SCNPlane(width: 0.52, height: 0.52 * logo.size.height / max(logo.size.width, 1))
      plane.firstMaterial = imageMaterial(wordmarkWithVBacking(logo))
      let node = SCNNode(geometry: plane)
      node.position = SCNVector3(0, 0.42, 0.115)
      coin.addChildNode(node)
    }
    addText(request.milestone, at: SCNVector3(0, -0.01, 0.12), to: coin, color: relief, size: 0.288, fontIdentifier: request.numberStyle)
    addStackedName(request.displayName, back: false, hasMotto: false, depth: 0.12, to: coin, color: relief, fontIdentifier: request.numberStyle)

    let back = SCNNode()
    back.eulerAngles.y = .pi
    let backName = String(request.displayName.uppercased().prefix(20))
    let backMotto = String(request.coinMotto.prefix(20))
    addStackedName(backName, back: true, hasMotto: !backMotto.isEmpty, depth: 0.12, to: back, color: relief, fontIdentifier: request.numberStyle)
    addText(backMotto, at: SCNVector3(0, 0.29, 0.12), to: back, color: relief, size: fittedTextSize(backMotto, preferred: 0.19, targetCharacters: 14, minimum: 0.15), fontIdentifier: request.reverseDetailFont)
    if request.hideDefaultFreeFrom != true {
      addText("FREE FROM", at: SCNVector3(0, 0.02, 0.12), to: back, color: relief, size: 0.17, fontIdentifier: request.reverseDetailFont)
    }
    for (index, value) in request.selections.prefix(3).enumerated() {
      let doc = String(value.uppercased().prefix(18))
      addText(doc, at: SCNVector3(0, -0.25 - Float(index) * 0.16, 0.12), to: back, color: relief, size: fittedTextSize(doc, preferred: 0.17, targetCharacters: 10, minimum: 0.12), fontIdentifier: request.reverseDetailFont)
    }
    coin.addChildNode(back)
    return scene
  }

  static func camera() -> SCNNode {
    let node = SCNNode()
    let camera = SCNCamera()
    camera.fieldOfView = 32
    node.camera = camera
    node.position = SCNVector3(0, 0, 5.2)
    node.look(at: SCNVector3(0, 0, 0))
    return node
  }

  static func render(request: CoinRequest) -> UIImage? {
    let renderer = SCNRenderer(device: MTLCreateSystemDefaultDevice())
    renderer.scene = makeScene(request: request)
    let snapshotCamera = camera()
    // Widget images should fill their frame; keep the live view's wider camera.
    snapshotCamera.camera?.fieldOfView = 23
    renderer.pointOfView = snapshotCamera
    let image = renderer.snapshot(atTime: 0, with: CGSize(width: request.width, height: request.height), antialiasingMode: .multisampling4X)
    return trimTransparentPadding(image)
  }

  // Trim only transparent cache padding; preserve all rendered pixels/effects.
  private static func trimTransparentPadding(_ image: UIImage) -> UIImage {
    guard let original = image.cgImage else { return image }
    let width = original.width, height = original.height
    guard let context = CGContext(data: nil, width: width, height: height,
      bitsPerComponent: 8, bytesPerRow: width * 4, space: CGColorSpaceCreateDeviceRGB(),
      bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue | CGBitmapInfo.byteOrder32Big.rawValue),
      let data = context.data else { return image }
    context.draw(original, in: CGRect(x: 0, y: 0, width: width, height: height))
    let pixels = data.assumingMemoryBound(to: UInt8.self)
    var minX = width, minY = height, maxX = -1, maxY = -1
    for y in 0..<height {
      for x in 0..<width where pixels[y * width * 4 + x * 4 + 3] != 0 {
        minX = min(minX, x); minY = min(minY, y)
        maxX = max(maxX, x); maxY = max(maxY, y)
      }
    }
    guard maxX >= minX, maxY >= minY,
      let cropped = original.cropping(to: CGRect(x: minX, y: minY, width: maxX - minX + 1, height: maxY - minY + 1)) else { return image }
    return UIImage(cgImage: cropped, scale: image.scale, orientation: image.imageOrientation)
  }

  // Names follow the approved DOC-style stack: one whitespace-delimited word
  // per centered row, preserving order and hyphens. Fit actual glyph bounds,
  // not character counts; reserve the motto's existing area on the reverse.
  private static func addStackedName(_ value: String, back: Bool, hasMotto: Bool, depth: Float, to parent: SCNNode, color: UIColor, fontIdentifier: String) {
    let words = String(value.prefix(20)).uppercased().split(whereSeparator: { $0.isWhitespace }).map(String.init)
    guard !words.isEmpty else { return }
    let firstY: Float = words.count == 1 ? (back ? 0.52 : -0.39) : (back ? 0.63 : -0.30)
    let lastY: Float = back ? (hasMotto ? 0.40 : 0.31) : -0.64
    let step: Float = words.count > 1 ? min(back ? 0.16 : 0.17, abs(firstY - lastY) / Float(words.count - 1)) : 0
    let preferred: CGFloat = words.count == 1 ? 0.207 : 0.17
    for (index, word) in words.enumerated() {
      let y = firstY + -step * Float(index)
      let holder = SCNNode()
      // Inter has disconnected outlines that SceneKit can drop. Preserve the
      // selected font's complete name glyphs via the existing CoreText path.
      if fontIdentifier == "inter", let lettering = rasterLettering(word, color: color, size: preferred, fontName: iosFontName(for: fontIdentifier)) {
        holder.addChildNode(lettering)
      } else {
        addText(word, at: SCNVector3Zero, to: holder, color: color, size: preferred, fontIdentifier: fontIdentifier)
      }
      guard let node = holder.childNodes.first else { continue }
      let (low, high) = node.boundingBox
      let width = max((high.x - low.x) * node.scale.x, 0.0001)
      let height = max((high.y - low.y) * node.scale.y, 0.0001)
      let maxHeight: Float = words.count == 1 ? 0.15 : min(0.12, step * 0.78)
      let edgeY = abs(y) + maxHeight / 2
      let maxWidth: Float = 2 * sqrt(max(0.82 * 0.82 - edgeY * edgeY, 0.01))
      let fit = min(1, min(maxWidth / width, maxHeight / height))
      node.scale = SCNVector3(node.scale.x * fit, node.scale.y * fit, node.scale.z)
      node.position = SCNVector3(0, y, depth)
      node.name = "coin-name-row-\(index)"
      parent.addChildNode(node)
    }
  }

  private static func addText(_ value: String, at position: SCNVector3, to parent: SCNNode, color: UIColor, size: CGFloat, fontIdentifier: String) {
    guard !value.isEmpty else { return }
    // These fonts have outlines that SceneKit can drop
    // from SCNText's mesh. Preserve their complete lettering on the existing
    // 3D coin using the CoreText raster path.
    if ["inter", "redaction_35", "unifrakturmaguntia"].contains(fontIdentifier),
       let node = rasterLettering(String(value.prefix(90)), color: color, size: size, fontName: iosFontName(for: fontIdentifier)) {
      node.position = position
      parent.addChildNode(node)
      return
    }
    let text = SCNText(string: String(value.prefix(90)), extrusionDepth: 0.025)
    text.font = UIFont(name: iosFontName(for: fontIdentifier), size: size) ?? UIFont.systemFont(ofSize: size)
    text.flatness = 0.001
    text.firstMaterial = material(color, metallic: 0.45)
    let node = SCNNode(geometry: text)
    let (min, max) = text.boundingBox
    node.pivot = SCNMatrix4MakeTranslation((min.x + max.x) / 2, (min.y + max.y) / 2, 0)
    node.position = position
    node.scale = SCNVector3(0.72, 0.72, 0.72)
    parent.addChildNode(node)
  }

  private static func rasterLettering(_ value: String, color: UIColor, size: CGFloat, fontName: String) -> SCNNode? {
    let scale: CGFloat = 1024
    let font = CTFontCreateWithName(fontName as CFString, size * scale, nil)
    let attributes: [NSAttributedString.Key: Any] = [
      NSAttributedString.Key(kCTFontAttributeName as String): font,
      NSAttributedString.Key(kCTForegroundColorAttributeName as String): color.cgColor
    ]
    let line = CTLineCreateWithAttributedString(NSAttributedString(string: value, attributes: attributes))
    let bounds = CTLineGetBoundsWithOptions(line, .useGlyphPathBounds)
    guard !bounds.isEmpty else { return nil }
    let width = Int(ceil(bounds.width)) + 8
    let height = Int(ceil(bounds.height)) + 8
    guard let context = CGContext(data: nil, width: width, height: height, bitsPerComponent: 8,
      bytesPerRow: width * 4, space: CGColorSpaceCreateDeviceRGB(),
      bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue) else { return nil }
    context.textPosition = CGPoint(x: 4 - bounds.minX, y: 4 - bounds.minY)
    CTLineDraw(line, context)
    guard let image = context.makeImage() else { return nil }
    let plane = SCNPlane(width: CGFloat(width) / scale * 0.72, height: CGFloat(height) / scale * 0.72)
    plane.firstMaterial = imageMaterial(UIImage(cgImage: image))
    return SCNNode(geometry: plane)
  }

  private static func fittedTextSize(_ value: String, preferred: CGFloat, targetCharacters: CGFloat, minimum: CGFloat) -> CGFloat {
    let count = max(CGFloat(value.count), 1)
    return max(minimum, preferred * min(1, targetCharacters / count))
  }

  private static func iosFontName(for identifier: String) -> String {
    _ = registeredCoinFonts
    let names: [String: String] = [
      "roboto": "Roboto-Bold",
      "inter": "Inter-Bold",
      "monospace": "SpaceMono-Bold",
      "redaction_35": "Redaction35-Regular",
      "unifrakturmaguntia": "GrenzeGotisch-SemiBold",
      "black_ops_one": "BlackOpsOne-Regular"
    ]
    return names[identifier] ?? names["roboto"]!
  }

  private static let registeredCoinFonts: Void = {
    for name in ["Roboto-Bold", "Inter-Bold", "SpaceMono-Bold", "Redaction35-Regular", "GrenzeGotisch-SemiBold", "BlackOpsOne-Regular"] {
      guard let url = Bundle.main.url(forResource: name, withExtension: "ttf") else { continue }
      CTFontManagerRegisterFontsForURL(url as CFURL, .process, nil)
    }
  }()

  private static func surfaceMaterial(_ color: UIColor, rim: Bool = false) -> SCNMaterial {
    guard let studio = studio else { return material(color, metallic: 0.45) }
    let surface = SCNMaterial()
    surface.lightingModel = .physicallyBased
    surface.diffuse.contents = color
    surface.metalness.contents = rim ? studio.rimMetalness : studio.faceMetalness
    surface.roughness.contents = rim ? studio.rimRoughness : studio.faceRoughness
    return surface
  }

  private static func material(_ color: UIColor, metallic: CGFloat) -> SCNMaterial {
    let material = SCNMaterial()
    material.lightingModel = .blinn
    material.diffuse.contents = color
    material.ambient.contents = color
    material.specular.contents = UIColor(white: 0.15, alpha: 1)
    material.shininess = 0.35
    material.metalness.contents = metallic
    material.roughness.contents = 0.28
    return material
  }

  private static func imageMaterial(_ image: UIImage) -> SCNMaterial {
    let material = SCNMaterial()
    material.lightingModel = .constant
    material.diffuse.contents = image
    material.isDoubleSided = true
    material.transparencyMode = .aOne
    return material
  }
}

public class V1CECoinRendererModule: Module {
  public func definition() -> ModuleDefinition {
    Name("V1CECoinRenderer")

    View(V1CECoinView.self) {
      Prop("requestJSON") { (view: V1CECoinView, json: String) in
        guard let data = json.data(using: .utf8), let request = try? JSONDecoder().decode(CoinRequest.self, from: data) else { return }
        view.update(request: request)
      }
    }

    Function("supportsFriendSnapshots") { true }

    Function("renderSnapshot") { (json: String) -> String in
      return autoreleasepool { () -> String in
        guard let data = json.data(using: .utf8), let request = try? JSONDecoder().decode(CoinRequest.self, from: data), let container = FileManager.default.containerURL(forSecurityApplicationGroupIdentifier: appGroup) else { return "" }
        if let key = request.snapshotKey, key.range(of: "^friend-[0-2]-[a-f0-9]{16}$", options: .regularExpression) == nil { return "" }
        if let revision = request.widgetRevision {
          guard request.snapshotKey == nil, revision.range(of: "^[a-f0-9]{16}$", options: .regularExpression) != nil else { return "" }
        }
        if let generation = request.ownerSnapshotGeneration {
          guard request.snapshotKey == nil, request.widgetRevision == nil,
                generation.range(of: "^[a-f0-9]{32}$", options: .regularExpression) != nil else { return "" }
        }
        let largeBack = request.hideDefaultFreeFrom == true
        if largeBack {
          guard request.showBack, request.snapshotKey == nil, request.widgetRevision == nil else { return "" }
        }
        guard let png = V1CECoinSceneFactory.render(request: request)?.pngData() else { return "" }
        let prefix = (request.snapshotKey ?? request.ownerSnapshotGeneration ?? request.widgetRevision).map { $0 + "-" } ?? ""
        let face = largeBack ? "large-back" : (request.showBack ? "back" : "front")
        let destination = container.appendingPathComponent("v1ce-coin-3d-\(prefix)\(face).png")
        do {
          try png.write(to: destination, options: .atomic)
          return destination.path
        } catch {
          return ""
        }
      }
    }

    Function("pruneFriendSnapshots") { (json: String) in
      guard let data = json.data(using: .utf8), let keys = try? JSONDecoder().decode([String].self, from: data),
            keys.allSatisfy({ $0.range(of: "^friend-[0-2]-[a-f0-9]{16}$", options: .regularExpression) != nil }),
            let container = FileManager.default.containerURL(forSecurityApplicationGroupIdentifier: appGroup) else { return }
      let keep = Set(keys.flatMap { key in ["v1ce-coin-3d-\(key)-front.png","v1ce-coin-3d-\(key)-back.png"] })
      for file in (try? FileManager.default.contentsOfDirectory(at: container, includingPropertiesForKeys: nil)) ?? [] {
        if file.lastPathComponent.hasPrefix("v1ce-coin-3d-friend-"), file.pathExtension == "png", !keep.contains(file.lastPathComponent) { try? FileManager.default.removeItem(at: file) }
      }
    }

    // Keep the published generation and its predecessor; never prune an image
    // while WidgetKit may still be decoding the immediately previous timeline.
    Function("pruneSnapshotRevisions") { (json: String) in
      guard let data = json.data(using: .utf8), let revisions = try? JSONDecoder().decode([String].self, from: data),
            !revisions.isEmpty, revisions.count <= 2,
            revisions.allSatisfy({ $0.range(of: "^([a-f0-9]{16}|[a-f0-9]{32})$", options: .regularExpression) != nil }),
            let container = FileManager.default.containerURL(forSecurityApplicationGroupIdentifier: appGroup) else { return }
      let keep = Set(revisions)
      for file in (try? FileManager.default.contentsOfDirectory(at: container, includingPropertiesForKeys: nil)) ?? [] {
        let name = file.lastPathComponent
        if name.range(of: ownerSnapshotPattern, options: .regularExpression) != nil,
           let generation = name.dropFirst("v1ce-coin-3d-".count).split(separator: "-").first,
           !keep.contains(String(generation)) { try? FileManager.default.removeItem(at: file) }
      }
    }

    Function("clearSnapshots") {
      guard let container = FileManager.default.containerURL(forSecurityApplicationGroupIdentifier: appGroup) else { return }
      for file in (try? FileManager.default.contentsOfDirectory(at: container, includingPropertiesForKeys: nil)) ?? [] {
        let name = file.lastPathComponent
        if name == "v1ce-coin-3d-front.png" || name == "v1ce-coin-3d-back.png" || name == "v1ce-coin-3d-large-back.png" || name.range(of: ownerSnapshotPattern, options: .regularExpression) != nil { try? FileManager.default.removeItem(at: file) }
      }
    }
  }
}

private extension UIColor {
  convenience init(hex: String) {
    let named: [String: String] = ["gold": "F5D680", "silver": "E0E0E0", "bronze": "CD7F32", "midnight": "0A0A0A", "rose_gold": "E8B4B8", "emerald": "2E8B57"]
    let raw = (named[hex] ?? hex).replacingOccurrences(of: "#", with: "")
    let value = UInt64(raw, radix: 16) ?? 0xF5D680
    self.init(red: CGFloat((value >> 16) & 255) / 255, green: CGFloat((value >> 8) & 255) / 255, blue: CGFloat(value & 255) / 255, alpha: 1)
  }
}

private func wordmarkWithVBacking(_ image: UIImage) -> UIImage {
  let format = UIGraphicsImageRendererFormat(); format.scale = image.scale
  return UIGraphicsImageRenderer(size: image.size, format: format).image { _ in
    let x = image.size.width / 287, y = image.size.height / 184
    let paper = UIBezierPath()
    paper.move(to: CGPoint(x: 4*x, y: 52*y))
    paper.addLine(to: CGPoint(x: 68*x, y: 35*y))
    paper.addLine(to: CGPoint(x: 87*x, y: 158*y))
    paper.addLine(to: CGPoint(x: 27*x, y: 177*y))
    paper.close(); UIColor.white.setFill(); paper.fill()
    image.draw(at: .zero)
  }
}
