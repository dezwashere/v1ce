import React, { useEffect, useMemo, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ScrollView, StyleSheet, Text, TouchableOpacity, useWindowDimensions, View } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";
import { fonts } from "@/constants/typography";
import { challengeForDate, hoursIntoUtcDay, scoreGuess, timeUntilNextUtcDay, utcDayNumber, type TileState } from "@/lib/dailyChallenge";
import FriendAvatar from "@/components/lounge/FriendAvatar";

const KEY_ROWS = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"];
function stateForLetter(guess: string, answer: string, index: number): TileState {
  return scoreGuess(guess, answer)[index];
}

export default function DailyChallengeScreen() {
  const router = useRouter();
  const colors = useColors();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const challenge = useMemo(() => challengeForDate(), []);
  const day = utcDayNumber();
  const storageKey = `v1ce_daily_challenge_v2_${day}`;
  const hintKey = `v1ce_daily_challenge_hints_v2_${day}`;
  const [guess, setGuess] = useState("");
  const [guesses, setGuesses] = useState<string[]>([]);
  const [revealedHints, setRevealedHints] = useState(0);
  const [message, setMessage] = useState("");
  const [loaded, setLoaded] = useState(false);
  const solved = guesses.includes(challenge.word);
  const finished = solved || guesses.length >= 6;
  const readyToCheck = loaded && !finished && guess.length === challenge.word.length;
  const remainingLetters = challenge.word.length - guess.length;
  const prompt = !loaded ? "LOADING YOUR GAME…" : solved ? "CORRECT WORD!" : finished ? "NO TRIES LEFT — TRY AGAIN TOMORROW" : message || (readyToCheck ? "READY — TAP ENTER" : guess.length ? `ADD ${remainingLetters} MORE ${remainingLetters === 1 ? "LETTER" : "LETTERS"}` : `ENTER ${challenge.word.length} LETTERS · ${6 - guesses.length} TRIES LEFT`);
  const hour = hoursIntoUtcDay();
  const availableHints = hour >= 16 ? 2 : hour >= 8 ? 1 : 0;
  const tileGap = 7;
  const tileSize = Math.min(49, Math.floor((width - 48 - tileGap * (challenge.word.length - 1)) / challenge.word.length));

  useEffect(() => {
    Promise.all([AsyncStorage.getItem(storageKey), AsyncStorage.getItem(hintKey)]).then(([savedGuesses, savedHints]) => {
      try {
        const parsed = savedGuesses ? JSON.parse(savedGuesses) : [];
        if (Array.isArray(parsed)) setGuesses(parsed.slice(0, 6));
      } catch {}
      const hintCount = Number(savedHints || 0);
      if (Number.isFinite(hintCount)) setRevealedHints(Math.max(0, Math.min(2, hintCount)));
      setLoaded(true);
    });
  }, [hintKey, storageKey]);

  const submit = async () => {
    if (!loaded || finished) return;
    if (guess.length !== challenge.word.length) {
      setMessage(`ENTER ${challenge.word.length} LETTERS`);
      return;
    }
    const next = [...guesses, guess];
    setGuesses(next);
    setGuess("");
    setMessage(guess === challenge.word ? "YOU FOUND IT" : `CHECK THE TILES · ${6 - next.length} TRIES LEFT`);
    await AsyncStorage.setItem(storageKey, JSON.stringify(next));
  };

  const pressLetter = (letter: string) => {
    if (!loaded || finished || guess.length >= challenge.word.length) return;
    setMessage("");
    setGuess(current => `${current}${letter}`);
  };

  const erase = () => {
    if (finished) return;
    setMessage("");
    setGuess(current => current.slice(0, -1));
  };

  const revealHint = async () => {
    if (revealedHints >= availableHints) return;
    const next = revealedHints + 1;
    setRevealedHints(next);
    await AsyncStorage.setItem(hintKey, String(next));
  };

  const keyState = (letter: string): TileState => {
    let best: TileState = "empty";
    guesses.forEach(previousGuess => {
      [...previousGuess].forEach((character, index) => {
        if (character !== letter) return;
        const state = stateForLetter(previousGuess, challenge.word, index);
        if (state === "exact") best = "exact";
        else if (state === "present" && best !== "exact") best = "present";
        else if (state === "absent" && best === "empty") best = "absent";
      });
    });
    return best;
  };

  const tileColors = (state: TileState) => {
    if (state === "exact") return { backgroundColor: "#2D7A50", borderColor: "#2D7A50", color: "#FFFFFF" };
    if (state === "present") return { backgroundColor: "#E6BD43", borderColor: "#E6BD43", color: "#161616" };
    if (state === "absent") return { backgroundColor: "#4B4F56", borderColor: "#4B4F56", color: "#FFFFFF" };
    return { backgroundColor: colors.background, borderColor: colors.border, color: colors.foreground };
  };

  return <View style={{ flex: 1, backgroundColor: colors.background }}>
    <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
      <TouchableOpacity onPress={() => router.back()} style={styles.back}><Text style={[styles.backText, { color: colors.foreground }]}>‹ LOUNGE</Text></TouchableOpacity>
      <View style={styles.titleRow}>
        <Text style={[styles.title, { color: colors.foreground }]}>DAILY CHALLENGE</Text>
        <Text style={[styles.timer, { color: colors.mutedForeground }]}>{timeUntilNextUtcDay()} LEFT</Text>
      </View>
      <Text style={[styles.instructions, { color: colors.mutedForeground }]}>Guess the 4-letter word in 6 personal tries. Tap ENTER to check. Your hints and guesses are private to you.</Text>
      <View style={styles.legend}>{([['exact', 'Right spot'], ['present', 'Wrong spot'], ['absent', 'Not in word']] as const).map(([state, label]) => {
        const palette = tileColors(state);
        return <View key={state} style={styles.legendItem}><View style={[styles.legendTile, { backgroundColor: palette.backgroundColor, borderColor: palette.borderColor }]} /><Text style={[styles.legendLabel, { color: colors.foreground }]}>{label}</Text></View>;
      })}</View>

      <View style={styles.board} accessibilityLabel={`Daily challenge. ${6 - guesses.length} guesses remaining.`}>
        {Array.from({ length: 6 }).map((_, rowIndex) => {
          const rowGuess = guesses[rowIndex] || (rowIndex === guesses.length && !finished ? guess : "");
          return <View key={rowIndex} style={[styles.tileRow, { gap: tileGap }]}>
            {Array.from({ length: challenge.word.length }).map((__, columnIndex) => {
              const state = guesses[rowIndex] ? stateForLetter(rowGuess, challenge.word, columnIndex) : "empty";
              const palette = tileColors(state);
              const active = rowIndex === guesses.length && !finished;
              const stateLabel = state === "exact" ? "right spot" : state === "present" ? "elsewhere in word" : state === "absent" ? "not in word" : "not checked";
              return <View key={columnIndex} accessible accessibilityLabel={`Row ${rowIndex + 1}, letter ${columnIndex + 1}: ${rowGuess[columnIndex] || "empty"}${rowGuess[columnIndex] ? `, ${stateLabel}` : ""}`} style={[styles.tile, { width: tileSize, height: tileSize, backgroundColor: palette.backgroundColor, borderColor: active ? colors.foreground : rowGuess[columnIndex] ? palette.borderColor : colors.border }]}>
                <Text style={[styles.tileText, { color: palette.color }]}>{rowGuess[columnIndex] || ""}</Text>
              </View>;
            })}
          </View>;
        })}
      </View>

      <View style={styles.feedbackRow}>
        <Text accessibilityRole="text" accessibilityLiveRegion="polite" style={[styles.message, { color: colors.foreground }]}>{prompt}</Text>
        <TouchableOpacity onPress={submit} disabled={!readyToCheck} accessibilityRole="button" accessibilityLabel="Enter word" accessibilityHint={finished ? "Today's game is complete" : "Submit these four letters and reveal the tile results"} accessibilityState={{ disabled: !readyToCheck }} style={[styles.checkButton, { backgroundColor: readyToCheck ? colors.foreground : colors.muted }]}><Text style={[styles.checkText, { color: readyToCheck ? colors.background : colors.mutedForeground }]}>ENTER</Text></TouchableOpacity>
      </View>
      {finished ? <Text style={[styles.result, { color: colors.foreground }]}>TODAY’S WORD: {challenge.word}</Text> : null}

      <View style={[styles.clueCard, { borderColor: colors.foreground }]}>
        <Text style={[styles.kicker, { color: colors.mutedForeground }]}>TODAY’S CLUE</Text>
        <Text style={[styles.clue, { color: colors.foreground }]}>{challenge.clue}</Text>
      </View>

      {revealedHints > 0 ? <View style={[styles.revealedHint, { borderColor: colors.border }]}>
        {challenge.hints.slice(0, revealedHints).map((hint, index) => <Text key={hint} style={[styles.hintText, { color: colors.foreground }]}>{index + 1}. {hint}</Text>)}
      </View> : null}
      <TouchableOpacity disabled={availableHints === 0 || revealedHints >= availableHints} onPress={revealHint} style={[styles.hintButton, { borderColor: colors.foreground, opacity: availableHints === 0 || revealedHints >= availableHints ? .45 : 1 }]}>
        <Text style={[styles.hintButtonText, { color: colors.foreground }]}>{availableHints === 0 ? "HINT AVAILABLE LATER" : revealedHints >= availableHints ? "ALL AVAILABLE HINTS REVEALED" : "USE A HINT"}</Text>
        <Text style={[styles.hintMeta, { color: colors.mutedForeground }]}>{Math.max(0, availableHints - revealedHints)} available</Text>
      </TouchableOpacity>

      <View style={[styles.friendStatus, { borderTopColor: colors.border }]}>
        <View style={styles.friendRow}>
          <Text style={[styles.friendCopy, { color: colors.mutedForeground }]}>Your guesses and revealed hints stay on this device.</Text>

        </View>
      </View>
    </ScrollView>
      <View style={[styles.keyboardDock, { backgroundColor: colors.background, borderTopColor: colors.border, paddingBottom: Math.max(insets.bottom, 10) }]}>
      <View style={styles.keyboard} accessibilityLabel="Letter keyboard">
        {KEY_ROWS.map((row, rowIndex) => <View key={row} style={styles.keyRow}>
          {rowIndex === 2 ? <TouchableOpacity onPress={submit} disabled={!loaded || finished} accessibilityRole="button" accessibilityLabel="Enter guess" style={[styles.actionKey, { backgroundColor: readyToCheck ? colors.foreground : colors.muted }]}><Text style={[styles.actionKeyText, { color: readyToCheck ? colors.background : colors.foreground }]}>ENTER</Text></TouchableOpacity> : null}
          {[...row].map(letter => {
            const state = keyState(letter);
            const palette = tileColors(state);
            return <TouchableOpacity key={letter} onPress={() => pressLetter(letter)} disabled={finished} style={[styles.key, { backgroundColor: state === "empty" ? colors.muted : palette.backgroundColor, borderColor: state === "empty" ? "transparent" : palette.borderColor }]}>
              <Text style={[styles.keyText, { color: palette.color }]}>{letter}</Text>
            </TouchableOpacity>;
          })}
          {rowIndex === 2 ? <TouchableOpacity onPress={erase} disabled={finished} style={[styles.actionKey, { backgroundColor: colors.muted }]} accessibilityLabel="Delete letter"><Text style={[styles.deleteText, { color: colors.foreground }]}>⌫</Text></TouchableOpacity> : null}
        </View>)}
      </View>

      </View>
  </View>;
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: 24, paddingTop: 18, paddingBottom: 32 },
  back: { alignSelf: "flex-start", paddingVertical: 6 },
  backText: { fontFamily: fonts.black, fontSize: 14, letterSpacing: 1.1 },
  titleRow: { marginTop: 6, flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", gap: 10 },
  title: { flex: 1, fontFamily: fonts.display, fontSize: 39, lineHeight: 43 },
  timer: { fontFamily: fonts.black, fontSize: 10, letterSpacing: 1, paddingBottom: 4 },
  instructions: { fontFamily: fonts.body, fontSize: 12, lineHeight: 17, marginTop: 7 },
  legend: { flexDirection: "row", justifyContent: "space-between", gap: 6, marginTop: 9 },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 5 },
  legendTile: { width: 20, height: 20, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  legendLabel: { fontFamily: fonts.bodyMedium, fontSize: 10 },
  board: { alignItems: "center", marginTop: 15, gap: 5 },
  tileRow: { flexDirection: "row" },
  tile: { borderWidth: 2, alignItems: "center", justifyContent: "center" },
  tileText: { fontFamily: fonts.black, fontSize: 22 },
  feedbackRow: { minHeight: 40, flexDirection: "row", alignItems: "center", gap: 10, marginTop: 10 },
  message: { flex: 1, fontFamily: fonts.black, fontSize: 11, lineHeight: 16, letterSpacing: .6, textAlign: "center" },
  checkButton: { minHeight: 38, minWidth: 76, paddingHorizontal: 12, alignItems: "center", justifyContent: "center", borderRadius: 3 },
  checkText: { fontFamily: fonts.black, fontSize: 12, letterSpacing: .8 },
  result: { fontFamily: fonts.black, fontSize: 15, letterSpacing: 1, textAlign: "center", marginTop: 12 },
  clueCard: { borderWidth: 2, paddingHorizontal: 14, paddingVertical: 11, marginTop: 15 },
  kicker: { fontFamily: fonts.black, fontSize: 11, letterSpacing: 1.8 },
  clue: { fontFamily: fonts.bodySemi, fontSize: 17, lineHeight: 22, marginTop: 4 },
  revealedHint: { borderWidth: 1, borderBottomWidth: 0, paddingHorizontal: 14, paddingTop: 11, gap: 5 },
  hintText: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20 },
  hintButton: { borderWidth: 2, minHeight: 44, alignItems: "center", justifyContent: "center", marginTop: 8 },
  hintButtonText: { fontFamily: fonts.black, fontSize: 13, letterSpacing: 1.3 },
  hintMeta: { fontFamily: fonts.bodySemi, fontSize: 11, marginTop: 1 },
  keyboardDock: { borderTopWidth: 1, paddingHorizontal: 12, paddingTop: 9 },
  keyboard: { gap: 5 },
  keyRow: { flexDirection: "row", justifyContent: "center", gap: 4 },
  key: { flex: 1, maxWidth: 40, height: 40, borderWidth: 1, borderRadius: 3, alignItems: "center", justifyContent: "center" },
  keyText: { fontFamily: fonts.black, fontSize: 14 },
  actionKey: { flex: 1.45, maxWidth: 58, height: 40, borderRadius: 3, alignItems: "center", justifyContent: "center" },
  actionKeyText: { fontFamily: fonts.black, fontSize: 9, letterSpacing: .3 },
  deleteText: { fontFamily: fonts.black, fontSize: 18 },
  friendStatus: { borderTopWidth: 1, paddingTop: 12, marginTop: 15 },
  friendRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 7 },
  friendCopy: { fontFamily: fonts.bodySemi, fontSize: 12, marginRight: 4 },
});
