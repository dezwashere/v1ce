import SwiftUI
import WidgetKit
import Foundation
import CoreText

private let group = "group.app.v1ce"
private let readyKey = "v1ce_widget_ready"
private let sobrietyDateKey = "v1ce_widget_sobriety_date"
private let displayNameKey = "v1ce_widget_display_name"
private let coinColorKey = "v1ce_widget_coin_color"
private let coinShapeKey = "v1ce_widget_coin_shape"
private let coinShapePathKey = "v1ce_widget_coin_shape_path"
private let numberStyleKey = "v1ce_widget_number_style"
private let coinShowBorderKey = "v1ce_widget_coin_show_border"
private let coinBorderColorKey = "v1ce_widget_coin_border_color"
private let coinNumberColorKey = "v1ce_widget_coin_number_color"
private let coinMottoKey = "v1ce_widget_coin_motto"
private let coinBackIconKey = "v1ce_widget_coin_back_icon"
private let isPremiumKey = "v1ce_widget_is_premium"
private let personalQuoteKey = "v1ce_widget_personal_quote"
private let avatarURLKey = "v1ce_widget_avatar_url"
private let avatarSeedKey = "v1ce_widget_avatar_seed"
private let selectedFriendsKey = "v1ce_widget_selected_friends"

private struct MarkerFriendAvatar: View {
  var body: some View {
    GeometryReader { geometry in
      let side = min(geometry.size.width, geometry.size.height)
      ZStack {
        Circle().fill(Color.white)
        Circle().stroke(Color.black, lineWidth: 1.5)
        Path { p in
          p.move(to: CGPoint(x: side * 0.12, y: side))
          p.addQuadCurve(to: CGPoint(x: side * 0.88, y: side), control: CGPoint(x: side * 0.50, y: side * 0.67))
          p.move(to: CGPoint(x: side * 0.30, y: side * 0.35))
          p.addQuadCurve(to: CGPoint(x: side * 0.70, y: side * 0.35), control: CGPoint(x: side * 0.50, y: side * 0.02))
          p.addLine(to: CGPoint(x: side * 0.73, y: side * 0.62))
          p.addQuadCurve(to: CGPoint(x: side * 0.28, y: side * 0.62), control: CGPoint(x: side * 0.50, y: side * 0.90))
          p.closeSubpath()
          p.move(to: CGPoint(x: side * 0.37, y: side * 0.46))
          p.addLine(to: CGPoint(x: side * 0.43, y: side * 0.46))
          p.move(to: CGPoint(x: side * 0.58, y: side * 0.46))
          p.addLine(to: CGPoint(x: side * 0.64, y: side * 0.46))
          p.move(to: CGPoint(x: side * 0.41, y: side * 0.64))
          p.addQuadCurve(to: CGPoint(x: side * 0.59, y: side * 0.64), control: CGPoint(x: side * 0.50, y: side * 0.71))
        }
        .stroke(Color.black, style: StrokeStyle(lineWidth: 1.8, lineCap: .round, lineJoin: .round))
      }
      .clipShape(Circle())
    }
  }
}

private struct LofiProfileAvatar: View {
  let seed: String

  private var variant: Int {
    let keys = ["MIA","CROSS","LEAF","JORDAN","PINK","DOTS","TAYLOR","CASEY"]
    let upper = seed.uppercased()
    if let direct = keys.firstIndex(of: upper) { return direct }
    return seed.unicodeScalars.reduce(0) { $0 + Int($1.value) } % keys.count
  }

  var body: some View {
    GeometryReader { geo in
      let w = geo.size.width, h = geo.size.height
      ZStack {
        switch variant {
        case 0:
          Circle().fill(Color(red: 244/255, green: 201/255, blue: 78/255))
          Path { p in
            p.move(to: CGPoint(x:0.08*w,y:0.05*h)); p.addLine(to: CGPoint(x:0.25*w,y:0)); p.addLine(to: CGPoint(x:0.38*w,y:h)); p.addLine(to: CGPoint(x:0.20*w,y:h)); p.closeSubpath()
            p.move(to: CGPoint(x:0.45*w,y:0)); p.addLine(to: CGPoint(x:0.56*w,y:0)); p.addLine(to: CGPoint(x:0.72*w,y:h)); p.addLine(to: CGPoint(x:0.58*w,y:h)); p.closeSubpath()
            p.move(to: CGPoint(x:0.76*w,y:0)); p.addLine(to: CGPoint(x:0.90*w,y:0.06*h)); p.addLine(to: CGPoint(x:0.98*w,y:0.72*h)); p.addLine(to: CGPoint(x:0.87*w,y:0.82*h)); p.closeSubpath()
          }.fill(Color(red:17/255,green:17/255,blue:17/255))
          Path { p in
            p.move(to: CGPoint(x:-0.10*w,y:0.47*h))
            p.addCurve(to: CGPoint(x:0.64*w,y:0.48*h), control1: CGPoint(x:0.15*w,y:0.30*h), control2: CGPoint(x:0.40*w,y:0.64*h))
            p.addCurve(to: CGPoint(x:1.12*w,y:0.38*h), control1: CGPoint(x:0.95*w,y:0.29*h), control2: CGPoint(x:1.02*w,y:0.36*h))
          }.stroke(Color(red:169/255,green:212/255,blue:1), lineWidth: 0.17*w)
        case 1:
          Circle().fill(Color(red:1,green:244/255,blue:232/255))
          Rectangle().fill(Color(red:243/255,green:74/255,blue:57/255)).frame(width:0.22*w,height:1.2*h).rotationEffect(.degrees(42))
          Rectangle().fill(Color(red:243/255,green:74/255,blue:57/255)).frame(width:0.22*w,height:1.2*h).rotationEffect(.degrees(-42))
        case 2:
          Circle().fill(Color(red:40/255,green:94/255,blue:52/255))
          Path { p in p.move(to: CGPoint(x:-0.1*w,y:0.88*h)); p.addLine(to: CGPoint(x:0.58*w,y:-0.05*h)); p.move(to: CGPoint(x:0.22*w,y:1.1*h)); p.addLine(to: CGPoint(x:0.88*w,y:-0.05*h)); p.move(to: CGPoint(x:-0.1*w,y:0.34*h)); p.addLine(to: CGPoint(x:w,y:0.92*h)) }.stroke(Color(red:230/255,green:213/255,blue:157/255), lineWidth:0.10*w)
        case 3:
          Circle().fill(Color(red:231/255,green:238/255,blue:1))
          Path { p in
            p.move(to: CGPoint(x:-0.08*w,y:0.20*h)); p.addLine(to: CGPoint(x:0.48*w,y:-0.05*h)); p.addLine(to: CGPoint(x:0.60*w,y:0.20*h)); p.addLine(to: CGPoint(x:0.10*w,y:0.46*h)); p.closeSubpath()
            p.move(to: CGPoint(x:0.30*w,y:0.52*h)); p.addLine(to: CGPoint(x:1.05*w,y:0.20*h)); p.addLine(to: CGPoint(x:1.10*w,y:0.45*h)); p.addLine(to: CGPoint(x:0.48*w,y:0.72*h)); p.closeSubpath()
            p.move(to: CGPoint(x:-0.05*w,y:0.72*h)); p.addLine(to: CGPoint(x:0.58*w,y:0.54*h)); p.addLine(to: CGPoint(x:0.70*w,y:0.83*h)); p.addLine(to: CGPoint(x:0,y:1.05*h)); p.closeSubpath()
          }.fill(Color(red:39/255,green:100/255,blue:232/255))
        case 4:
          Circle().fill(Color(red:244/255,green:154/255,blue:162/255))
          ForEach([CGPoint(x:0.20,y:0.18),CGPoint(x:0.66,y:0.16),CGPoint(x:0.36,y:0.53),CGPoint(x:0.77,y:0.65),CGPoint(x:0.19,y:0.83)], id: \.x) { pt in
            Ellipse().fill(Color(red:21/255,green:21/255,blue:21/255)).frame(width:0.27*w,height:0.20*h).position(x:pt.x*w,y:pt.y*h)
          }
        case 5:
          Circle().fill(Color(red:247/255,green:196/255,blue:53/255))
          ForEach([(0.22,0.20,0.13),(0.65,0.13,0.11),(0.84,0.46,0.15),(0.42,0.52,0.14),(0.19,0.79,0.12),(0.69,0.82,0.16)], id: \.0) { x,y,r in
            Circle().fill(Color(red:20/255,green:20/255,blue:20/255)).frame(width:2*r*w,height:2*r*h).position(x:x*w,y:y*h)
          }
        case 6:
          Circle().fill(Color(red:244/255,green:240/255,blue:234/255))
          Path { p in p.move(to: CGPoint(x:-0.08*w,y:0.22*h)); p.addCurve(to: CGPoint(x:1.08*w,y:0.14*h), control1: CGPoint(x:0.16*w,y:0), control2: CGPoint(x:0.57*w,y:0.14*h)) }.stroke(Color(red:45/255,green:170/255,blue:131/255), lineWidth:0.13*w)
          Path { p in p.move(to: CGPoint(x:-0.08*w,y:0.58*h)); p.addCurve(to: CGPoint(x:1.08*w,y:0.47*h), control1: CGPoint(x:0.14*w,y:0.35*h), control2: CGPoint(x:0.58*w,y:0.49*h)) }.stroke(Color.black, lineWidth:0.15*w)
          Path { p in p.move(to: CGPoint(x:0,y:0.90*h)); p.addCurve(to: CGPoint(x:1.08*w,y:0.80*h), control1: CGPoint(x:0.20*w,y:0.67*h), control2: CGPoint(x:0.66*w,y:0.78*h)) }.stroke(Color(red:240/255,green:161/255,blue:186/255), lineWidth:0.11*w)
        default:
          Circle().fill(Color(red:247/255,green:239/255,blue:226/255))
          VStack(spacing:0) {
            HStack(spacing:0) { Color(red:242/255,green:163/255,blue:58/255); Color.black }
            HStack(spacing:0) { Color.black; Color(red:246/255,green:240/255,blue:222/255) }
          }
        }
      }
      .clipShape(Circle())
    }
  }
}

private struct WidgetProfileAvatar: View {
  let urlString: String
  let seed: String

  var body: some View {
    Group {
      if let url = URL(string: urlString), url.scheme == "https" {
        AsyncImage(url: url) { image in
          image.resizable().scaledToFill()
        } placeholder: {
          LofiProfileAvatar(seed: seed)
        }
      } else {
        LofiProfileAvatar(seed: seed)
      }
    }
    .clipShape(Circle())
  }
}

private struct WidgetFriend: Decodable, Identifiable {
  let id: String
  let name: String
  let avatar: String
  let sobrietyDate: String?
}

private func selectedFriends() -> [WidgetFriend] {
  guard let json = UserDefaults(suiteName: group)?.string(forKey: selectedFriendsKey),
        let data = json.data(using: .utf8) else { return [] }
  let decoded = (try? JSONDecoder().decode([WidgetFriend].self, from: data)) ?? []
  return Array(decoded.prefix(3))
}

struct Snapshot: Codable {
  let sobrietyDate: String
  let displayName: String
  let coinColor: String
  let coinShape: String
  let coinShapePath: String?
  let numberStyle: String
  let coinShowBorder: Bool
  let coinBorderColor: String?
  let coinNumberColor: String?
  let coinMotto: String
  let coinBackIcon: String
  let isPremium: Bool
  let personalQuote: String
  let avatarUrl: String
  let avatarSeed: String

  init(
    sobrietyDate: String,
    displayName: String,
    coinColor: String,
    coinShape: String,
    coinShapePath: String?,
    numberStyle: String,
    coinShowBorder: Bool,
    coinBorderColor: String?,
    coinNumberColor: String?,
    coinMotto: String,
    coinBackIcon: String,
    isPremium: Bool,
    personalQuote: String,
    avatarUrl: String,
    avatarSeed: String
  ) {
    self.sobrietyDate = sobrietyDate
    self.displayName = displayName
    self.coinColor = coinColor
    self.coinShape = coinShape
    self.coinShapePath = coinShapePath
    self.numberStyle = numberStyle
    self.coinShowBorder = coinShowBorder
    self.coinBorderColor = coinBorderColor
    self.coinNumberColor = coinNumberColor
    self.coinMotto = coinMotto
    self.coinBackIcon = coinBackIcon
    self.isPremium = isPremium
    self.personalQuote = personalQuote
    self.avatarUrl = avatarUrl
    self.avatarSeed = avatarSeed
  }

  init(from decoder: Decoder) throws {
    let c = try decoder.container(keyedBy: CodingKeys.self)
    sobrietyDate = try c.decode(String.self, forKey: .sobrietyDate)
    displayName = try c.decodeIfPresent(String.self, forKey: .displayName) ?? ""
    coinColor = try c.decodeIfPresent(String.self, forKey: .coinColor) ?? "#F5D680"
    coinShape = try c.decodeIfPresent(String.self, forKey: .coinShape) ?? "circle"
    coinShapePath = try c.decodeIfPresent(String.self, forKey: .coinShapePath)
    numberStyle = try c.decodeIfPresent(String.self, forKey: .numberStyle) ?? "classic"
    coinShowBorder = try c.decodeIfPresent(Bool.self, forKey: .coinShowBorder) ?? true
    coinBorderColor = try c.decodeIfPresent(String.self, forKey: .coinBorderColor)
    coinNumberColor = try c.decodeIfPresent(String.self, forKey: .coinNumberColor)
    coinMotto = try c.decodeIfPresent(String.self, forKey: .coinMotto) ?? ""
    coinBackIcon = try c.decodeIfPresent(String.self, forKey: .coinBackIcon) ?? "none"
    isPremium = try c.decodeIfPresent(Bool.self, forKey: .isPremium) ?? false
    personalQuote = try c.decodeIfPresent(String.self, forKey: .personalQuote) ?? ""
    avatarUrl = try c.decodeIfPresent(String.self, forKey: .avatarUrl) ?? ""
    avatarSeed = try c.decodeIfPresent(String.self, forKey: .avatarSeed) ?? "MIA"
  }
}

private func snap() -> Snapshot? {
  guard let defaults = UserDefaults(suiteName: group) else { return nil }

  if defaults.integer(forKey: readyKey) == 1,
     let sobrietyDate = defaults.string(forKey: sobrietyDateKey),
     !sobrietyDate.isEmpty {
    return Snapshot(
      sobrietyDate: sobrietyDate,
      displayName: defaults.string(forKey: displayNameKey) ?? "",
      coinColor: defaults.string(forKey: coinColorKey) ?? "#F5D680",
      coinShape: defaults.string(forKey: coinShapeKey) ?? "circle",
      coinShapePath: defaults.string(forKey: coinShapePathKey),
      numberStyle: defaults.string(forKey: numberStyleKey) ?? "classic",
      coinShowBorder: defaults.integer(forKey: coinShowBorderKey) != 0,
      coinBorderColor: defaults.string(forKey: coinBorderColorKey),
      coinNumberColor: defaults.string(forKey: coinNumberColorKey),
      coinMotto: defaults.string(forKey: coinMottoKey) ?? "",
      coinBackIcon: defaults.string(forKey: coinBackIconKey) ?? "none",
      isPremium: defaults.integer(forKey: isPremiumKey) != 0,
      personalQuote: defaults.string(forKey: personalQuoteKey) ?? "",
      avatarUrl: defaults.string(forKey: avatarURLKey) ?? "",
      avatarSeed: defaults.string(forKey: avatarSeedKey) ?? "MIA"
    )
  }

  if let data = defaults.data(forKey: "v1ce_widget_profile_v1") {
    return try? JSONDecoder().decode(Snapshot.self, from: data)
  }
  if let string = defaults.string(forKey: "v1ce_widget_profile_v1"), let data = string.data(using: .utf8) {
    return try? JSONDecoder().decode(Snapshot.self, from: data)
  }
  return nil
}

private func days(_ s: String, _ now: Date) -> Int {
  let f = DateFormatter()
  f.dateFormat = "yyyy-MM-dd"
  f.timeZone = .current
  guard let x = f.date(from: String(s.prefix(10))) else { return 0 }
  return max(0, Calendar.current.dateComponents([.day],
    from: Calendar.current.startOfDay(for: x),
    to: Calendar.current.startOfDay(for: now)
  ).day ?? 0)
}

private func display(_ d: Int) -> (Int, String) {
  let y = d / 365
  let m = (d % 365) / 30
  if y > 0 { return (y, y == 1 ? "YEAR" : "YEARS") }
  if m > 0 { return (m, m == 1 ? "MONTH" : "MONTHS") }
  return (d, "DAYS")
}

private func hexColor(_ h: String) -> Color {
  let named: [String: String] = [
    "gold": "#F5D680", "silver": "#E0E0E0", "bronze": "#CD7F32",
    "rose_gold": "#E8B4B8", "midnight": "#0A0A0A", "emerald": "#2E8B57"
  ]
  let raw = named[h] ?? h
  let x = raw.replacingOccurrences(of: "#", with: "")
  guard x.count == 6, let n = UInt64(x, radix: 16) else { return Color(red: 0.96, green: 0.84, blue: 0.50) }
  return Color(red: Double((n >> 16) & 255) / 255,
               green: Double((n >> 8) & 255) / 255,
               blue: Double(n & 255) / 255)
}

private func luminance(_ color: String) -> Double {
  let named: [String: String] = [
    "gold": "#F5D680", "silver": "#E0E0E0", "bronze": "#CD7F32",
    "rose_gold": "#E8B4B8", "midnight": "#0A0A0A", "emerald": "#2E8B57"
  ]
  let raw = (named[color] ?? color).replacingOccurrences(of: "#", with: "")
  guard raw.count == 6, let n = UInt64(raw, radix: 16) else { return 0.8 }
  let r = Double((n >> 16) & 255), g = Double((n >> 8) & 255), b = Double(n & 255)
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255
}

private func autoContrast(_ color: String) -> Color {
  luminance(color) > 0.6 ? .black : luminance(color) > 0.5 ? Color(red: 0.04, green: 0.04, blue: 0.04) : .white
}

private func customColor(_ value: String?, fallback: Color) -> Color {
  guard let value, !value.isEmpty else { return fallback }
  return hexColor(value)
}

private let fontNames: [String: String] = [
  "classic": "Cinzel",
  "poppins": "Poppins",
  "monospace": "Space Mono",
  "fredoka": "Fredoka",
  "serif": "IBM Plex Serif",
  "dmsans": "DM Sans",
  "courier": "Courier Prime",
  "bodoni": "Bodoni Moda",
  "syne": "Syne",
  "pacifico": "Pacifico",
  "bebas": "Bebas Neue",
  "inter": "Inter",
  "big_shoulders_stencil": "Big Shoulders Stencil",
  "roboto_mono": "Roboto Mono",
  "oswald": "Oswald",
  "raleway": "Raleway",
  "fraunces": "Fraunces",
  "caveat": "Caveat",
  "dyna_puff": "DynaPuff"
]

private func widgetFont(_ style: String, size: CGFloat) -> Font {
  Font.custom(fontNames[style] ?? "Big Shoulders Stencil", size: size)
}

private func polygon(_ points: String, in rect: CGRect) -> Path {
  var p = Path()
  let pts = points.split(separator: " ").compactMap { part -> (CGFloat, CGFloat)? in
    let pair = part.split(separator: ",")
    guard pair.count == 2, let x = Double(pair[0]), let y = Double(pair[1]) else { return nil }
    return (CGFloat(x) / 100, CGFloat(y) / 100)
  }
  guard let first = pts.first else { return p }
  p.move(to: CGPoint(x: rect.minX + first.0 * rect.width, y: rect.minY + first.1 * rect.height))
  for point in pts.dropFirst() {
    p.addLine(to: CGPoint(x: rect.minX + point.0 * rect.width, y: rect.minY + point.1 * rect.height))
  }
  p.closeSubpath()
  return p
}

private let shapePoints: [String: String] = [
  "hexagon": "25,0 75,0 100,50 75,100 25,100 0,50",
  "octagon": "30,0 70,0 100,30 100,70 70,100 30,100 0,70 0,30",
  "shield": "50,0 100,15 100,65 50,100 0,65 0,15",
  "diamond": "50,0 95,50 50,100 5,50",
  "star": "50,0 61,35 98,35 68,57 79,91 50,70 21,91 32,57 2,35 39,35",
  "badge": "50,0 65,10 82,5 90,20 100,30 95,50 100,70 90,80 82,95 65,90 50,100 35,90 18,95 10,80 0,70 5,50 0,30 10,20 18,5 35,10",
  "arrow": "0,35 55,35 55,10 100,50 55,90 55,65 0,65"
]

private extension View {
  @ViewBuilder
  func v1ceWidgetBackground(_ background: Color) -> some View {
    if #available(iOS 17.0, *) {
      self.containerBackground(for: .widget) { background }
    } else {
      self.background(background)
    }
  }
}

private struct CoinShape: Shape {
  let name: String
  let custom: String?

  func path(in rect: CGRect) -> Path {
    if name == "circle" { return Path(ellipseIn: rect) }
    if name == "drawn", let custom { return polygon(custom, in: rect) }
    return polygon(shapePoints[name] ?? shapePoints["hexagon"]!, in: rect)
  }
}

private func registerWidgetFonts() {
  let names = [
    "BigShouldersStencilDisplay-Regular",
    "Cinzel", "Poppins", "SpaceMono", "Fredoka", "IBMPlexSerif", "DMSans",
    "CourierPrime", "BodoniModa", "Syne", "Pacifico", "BebasNeue", "Inter",
    "RobotoMono", "Oswald", "Raleway", "Fraunces", "Caveat", "DynaPuff"
  ]
  for name in names {
    guard let url = Bundle.main.url(forResource: name, withExtension: "ttf") else { continue }
    CTFontManagerRegisterFontsForURL(url as CFURL, .process, nil)
  }
}

struct Entry: TimelineEntry {
  let date: Date
  let data: Snapshot?
  let showBack: Bool
}

struct Provider: TimelineProvider {
  func placeholder(in c: Context) -> Entry { Entry(date: .now, data: nil, showBack: false) }
  func getSnapshot(in c: Context, completion: @escaping (Entry) -> Void) {
    completion(Entry(date: .now, data: snap(), showBack: false))
  }
  func getTimeline(in c: Context, completion: @escaping (Timeline<Entry>) -> Void) {
    let n = Date()
    let data = snap()
    let interval: TimeInterval = 30 * 60
    let slot = Int(n.timeIntervalSince1970 / interval)
    let firstBoundary = Date(timeIntervalSince1970: Double(slot + 1) * interval)

    var entries = [Entry(date: n, data: data, showBack: slot % 2 != 0)]
    for offset in 0..<48 {
      let date = firstBoundary.addingTimeInterval(Double(offset) * interval)
      entries.append(Entry(date: date, data: data, showBack: (slot + offset + 1) % 2 != 0))
    }

    let refresh = firstBoundary.addingTimeInterval(48 * interval)
    completion(Timeline(entries: entries, policy: .after(refresh)))
  }
}

struct V1CEWidgetView: View {
  let entry: Entry
  @Environment(\.widgetFamily) var family

  var body: some View {
    let data = entry.data
    let d = data.map { days($0.sobrietyDate, entry.date) } ?? 0
    let value = display(d)
    let bgName = data?.coinColor ?? "gold"
    let bg = hexColor(bgName)
    let text = customColor(data?.coinNumberColor, fallback: autoContrast(bgName))
    let border = customColor(data?.coinBorderColor, fallback: autoContrast(bgName))
    let showBorder = data?.coinShowBorder ?? true
    let shapeName = data?.coinShape ?? "circle"
    let style = data?.numberStyle ?? "classic"

    GeometryReader { geo in
      let isSmall = family == .systemSmall
      let isMedium = family == .systemMedium
      let coinSide = family == .systemLarge ? max(92, min(geo.size.width * 0.46, geo.size.height * 0.43, 150)) : max(0, min(geo.size.width, geo.size.height) - (isSmall ? 20 : 32))
      let numberFont = widgetFont(style, size: isSmall ? 34 : 42)
      let labelFont = widgetFont(style, size: isSmall ? 9 : 11)
      let detailFont = widgetFont(style, size: isSmall ? 7 : 9)

      let coin = ZStack {
        CoinShape(name: shapeName, custom: data?.coinShapePath)
          .fill(bg)
          .frame(width: coinSide, height: coinSide)
        if showBorder {
          CoinShape(name: shapeName, custom: data?.coinShapePath)
            .stroke(border, lineWidth: 2)
            .frame(width: max(0, coinSide - 10), height: max(0, coinSide - 10))
        }
        VStack(spacing: isSmall ? 1 : 4) {
          Text("\(value.0)")
            .font(numberFont)
            .minimumScaleFactor(0.45)
            .lineLimit(1)
            .padding(.bottom, isSmall ? 0 : 1)
          Text(value.1)
            .font(labelFont)
            .tracking(1.8)
            .lineLimit(1)
          if family != .systemLarge || data?.coinMotto.isEmpty == false {
            Text((data?.coinMotto.isEmpty == false ? data?.coinMotto : nil) ?? "FREE FROM")
              .font(detailFont)
              .tracking(1.2)
              .multilineTextAlignment(.center)
              .lineLimit(2)
              .minimumScaleFactor(0.58)
          }
          if entry.showBack, let icon = data?.coinBackIcon, icon != "none" {
            let symbol: String = {
              switch icon {
              case "mountain": return "mountain.2"
              case "palm": return "tree"
              case "smiley": return "face.smiling"
              case "clover": return "leaf"
              case "butterfly": return "butterfly"
              case "wave": return "water.waves"
              default: return ""
              }
            }()
            if !symbol.isEmpty {
              Image(systemName: symbol)
                .font(.system(size: max(8, coinSide * 0.095), weight: .light))
                .accessibilityHidden(true)
            }
          }
          if entry.showBack, let name = data?.displayName, !name.isEmpty {
            Text(String(name.prefix(20)).uppercased())
              .font(detailFont)
              .tracking(1.2)
              .lineLimit(1)
              .minimumScaleFactor(0.6)
          }
        }
        .foregroundColor(text)
        .padding(10)
        if entry.showBack && !(data?.isPremium ?? false) {
          Text("V1CE")
            .font(widgetFont(style, size: 7))
            .tracking(2)
            .foregroundColor(text.opacity(0.42))
            .frame(width: coinSide * 0.72, height: coinSide * 0.72, alignment: .top)
        }
      }

      Group {
        if isSmall {
          coin.frame(maxWidth: .infinity, maxHeight: .infinity)
        } else if isMedium {
          HStack(spacing: 8) {
            VStack(alignment: .leading, spacing: 6) {
              HStack(spacing: 8) {
                WidgetProfileAvatar(urlString: data?.avatarUrl ?? "", seed: data?.avatarSeed ?? "MIA")
                  .frame(width: 38, height: 38)
                VStack(alignment: .leading, spacing: 1) {
                  Text("\(value.0) \(value.1)")
                    .font(.system(size: 21, weight: .semibold, design: .rounded))
                    .minimumScaleFactor(0.6)
                    .lineLimit(1)
                  Text("SOBRIETY")
                    .font(.system(size: 9, weight: .medium))
                    .tracking(1.8)
                }
              }
              ViewThatFits(in: .vertical) {
                ForEach([12.0, 11.0, 10.0, 9.0], id: \.self) { fontSize in
                  Text(data?.personalQuote.isEmpty == false ? (data?.personalQuote ?? "") : "Add a personal quote in your profile")
                    .font(.system(size: fontSize))
                    .italic()
                    .fixedSize(horizontal: false, vertical: true)
                    .foregroundStyle(.secondary)
                }
              }
              .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
            }
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
            coin.frame(width: coinSide, height: coinSide)
          }
          .padding(10)
        } else if family == .systemLarge {
          let widgetFriends = selectedFriends()
          VStack(spacing: 9) {
            HStack(spacing: 8) {
              WidgetProfileAvatar(urlString: data?.avatarUrl ?? "", seed: data?.avatarSeed ?? "MIA")
                .frame(width: 34, height: 34)
              Text("V1CE").font(.system(size: 15, weight: .bold)).tracking(4)
              Spacer()
              Text("PROGRESS OVER PERFECTION")
                .font(.system(size: 8, weight: .medium)).tracking(0.7)
                .lineLimit(1).minimumScaleFactor(0.7)
            }
            coin.frame(width: coinSide, height: coinSide)
              .padding(.vertical, 2)
            Spacer(minLength: 0)
            HStack(alignment: .top, spacing: 6) {
              ForEach(0..<3, id: \.self) { index in
                VStack(spacing: 4) {
                  if index < widgetFriends.count,
                     let url = URL(string: widgetFriends[index].avatar),
                     url.scheme == "https" {
                    AsyncImage(url: url) { image in
                      image.resizable().scaledToFill()
                    } placeholder: {
                      MarkerFriendAvatar()
                    }
                    .frame(width: min(54, geo.size.width * 0.17), height: min(54, geo.size.width * 0.17)).clipShape(Circle())
                  } else {
                    MarkerFriendAvatar()
                      .frame(width: min(54, geo.size.width * 0.17), height: min(54, geo.size.width * 0.17))
                  }
                  Text(index < widgetFriends.count ? widgetFriends[index].name : "Add friend")
                    .font(.system(size: 11, weight: .semibold))
                    .lineLimit(2).minimumScaleFactor(0.7)
                    .multilineTextAlignment(.center)
                  if index < widgetFriends.count, let date = widgetFriends[index].sobrietyDate, !date.isEmpty {
                    let progress = display(days(date, entry.date))
                    Text("\(progress.0) \(progress.1)")
                      .font(.system(size: 10, weight: .medium))
                      .foregroundStyle(.secondary)
                      .lineLimit(1).minimumScaleFactor(0.65)
                  }
                }.frame(maxWidth: .infinity, alignment: .top)
              }
            }
          }
          .padding(15)
          .foregroundColor(.white)
        } else {
          // Accessory families need their own compact treatment.
          VStack(spacing: 2) {
            Text("\(value.0)").font(.headline)
            Text(value.1).font(.caption2)
          }
          .minimumScaleFactor(0.6)
        }
      }
      .frame(maxWidth: .infinity, maxHeight: .infinity)
    }
    .id(entry.showBack)
    .transition(.asymmetric(
      insertion: .push(from: entry.showBack ? .trailing : .leading),
      removal: .push(from: entry.showBack ? .leading : .trailing)
    ))
    .animation(.easeInOut(duration: 0.8), value: entry.showBack)
    .v1ceWidgetBackground(family == .systemLarge ? Color.black : bg)
    .widgetURL(URL(string: "v1ce://widget"))
  }
}

@main
struct V1CEWidget: Widget {
  let kind = "V1CEWidget"

  init() {
    registerWidgetFonts()
  }

  var body: some WidgetConfiguration {
    StaticConfiguration(kind: kind, provider: Provider()) { V1CEWidgetView(entry: $0) }
      .configurationDisplayName("V1CE")
      .description("Your V1CE sobriety count.")
      .supportedFamilies([
        .systemSmall, .systemMedium, .systemLarge,
        .accessoryCircular, .accessoryRectangular, .accessoryInline
      ])
  }
}
