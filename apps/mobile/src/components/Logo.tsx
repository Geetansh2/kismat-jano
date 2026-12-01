import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line } from 'react-native-svg';
import { colors, fonts } from '@/theme/tokens';

export function Logo() {
  const rays = Array.from({ length: 8 }, (_, i) => (i * Math.PI) / 4);
  return (
    <View style={styles.row}>
      <Svg width={36} height={36} viewBox="0 0 36 36">
        <Circle cx={18} cy={18} r={18} fill={colors.sindoor} />
        <Circle cx={18} cy={18} r={7} fill={colors.marigold} />
        {rays.map((a, i) => (
          <Line
            key={i}
            x1={18 + Math.cos(a) * 10}
            y1={18 + Math.sin(a) * 10}
            x2={18 + Math.cos(a) * 14}
            y2={18 + Math.sin(a) * 14}
            stroke={colors.marigold}
            strokeWidth={2}
            strokeLinecap="round"
          />
        ))}
      </Svg>
      <Text style={styles.name}>KismatBadlo</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  name: { fontFamily: fonts.heading, fontSize: 24, color: colors.sindoor },
});
