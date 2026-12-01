import Svg, { Circle, Line, Path } from 'react-native-svg';
import { colors } from '@/theme/tokens';

// The sun-and-planets picture from the Welcome screen, drawn with shapes.
export function SunIllustration({ size = 230 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 230 230">
      <Circle cx={115} cy={115} r={115} fill={colors.marigoldTint} />
      <Circle cx={115} cy={115} r={92} fill="none" stroke={colors.marigold} strokeOpacity={0.4} strokeDasharray="3 5" />
      <Circle cx={115} cy={115} r={60} fill="none" stroke={colors.white} strokeOpacity={0.6} strokeWidth={2} />
      <Circle cx={115} cy={115} r={32} fill={colors.marigold} />
      <Line x1={115} y1={58} x2={115} y2={70} stroke={colors.marigold} strokeWidth={3} strokeLinecap="round" />
      <Line x1={115} y1={160} x2={115} y2={172} stroke={colors.marigold} strokeWidth={3} strokeLinecap="round" />
      <Line x1={58} y1={115} x2={70} y2={115} stroke={colors.marigold} strokeWidth={3} strokeLinecap="round" />
      <Circle cx={52} cy={62} r={13} fill="#B8553A" />
      <Circle cx={174} cy={115} r={9} fill={colors.sindoor} />
      <Circle cx={68} cy={170} r={6} fill={colors.sindoor} />
      <Circle cx={185} cy={185} r={7} fill={colors.muted} />
      <Path d="M204 30 l4 10 l10 4 l-10 4 l-4 10 l-4 -10 l-10 -4 l10 -4 z" fill="#B8553A" />
      <Path d="M22 186 l2.5 6 l6 2.5 l-6 2.5 l-2.5 6 l-2.5 -6 l-6 -2.5 l6 -2.5 z" fill="#B8553A" />
    </Svg>
  );
}
