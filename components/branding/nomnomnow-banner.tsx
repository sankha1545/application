import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from 'react-native-svg';
import { Text, View } from 'react-native';

type NomNomNowBannerProps = {
  compact?: boolean;
};

export function NomNomNowBanner({ compact = false }: NomNomNowBannerProps) {
  return (
    <View
      className={`overflow-hidden rounded-[28px] border border-white/60 bg-white/92 ${compact ? 'mb-4 px-3 py-3' : 'mb-5 px-4 py-4'}`}>
      <View className={`absolute -right-6 -top-6 rounded-full bg-accent/18 ${compact ? 'h-16 w-16' : 'h-24 w-24'}`} />
      <View className={`absolute bottom-0 left-0 rounded-tr-[32px] bg-accent/12 ${compact ? 'h-10 w-16' : 'h-16 w-28'}`} />

      <View className="items-center">
        <View
          className={`w-full overflow-hidden rounded-[22px] bg-[#fff7dc] ${compact ? 'mb-2 px-2 py-2' : 'mb-4 px-3 py-3'}`}>
          <View className="items-center">
            <Svg fill="none" height={compact ? 84 : 150} viewBox="0 0 260 150" width={compact ? 170 : 260}>
            <Defs>
              <LinearGradient id="chefHat" x1="44" x2="110" y1="20" y2="56">
                <Stop offset="0" stopColor="#ffffff" />
                <Stop offset="1" stopColor="#ffe7a0" />
              </LinearGradient>
              <LinearGradient id="jacket" x1="72" x2="140" y1="86" y2="145">
                <Stop offset="0" stopColor="#ffd452" />
                <Stop offset="1" stopColor="#f2b406" />
              </LinearGradient>
              <LinearGradient id="platter" x1="124" x2="222" y1="86" y2="110">
                <Stop offset="0" stopColor="#ffffff" />
                <Stop offset="1" stopColor="#ececec" />
              </LinearGradient>
              <LinearGradient id="chicken" x1="154" x2="214" y1="74" y2="108">
                <Stop offset="0" stopColor="#d77d23" />
                <Stop offset="1" stopColor="#8f4209" />
              </LinearGradient>
            </Defs>

            <Rect fill="#fff7dc" height="150" rx="20" width="260" />
            <Ellipse cx="214" cy="132" fill="#f6d271" opacity="0.35" rx="40" ry="11" />
            <Ellipse cx="82" cy="133" fill="#f6d271" opacity="0.28" rx="54" ry="13" />

            <Path
              d="M170 48C164 39 164 31 169 23C175 14 175 9 170 0"
              opacity="0.35"
              stroke="#8b95a7"
              strokeLinecap="round"
              strokeWidth="4"
            />
            <Path
              d="M190 52C184 43 184 35 190 27C196 18 196 12 191 4"
              opacity="0.4"
              stroke="#8b95a7"
              strokeLinecap="round"
              strokeWidth="4"
            />
            <Path
              d="M210 48C204 40 204 33 209 26C215 18 215 11 210 3"
              opacity="0.3"
              stroke="#8b95a7"
              strokeLinecap="round"
              strokeWidth="4"
            />

            <G>
              <Circle cx="72" cy="60" fill="#f3c49b" r="22" />
              <Path
                d="M48 49C47 33 59 20 74 20C88 20 99 32 98 48C91 44 81 42 72 42C63 42 54 44 48 49Z"
                fill="#4f3114"
              />
              <Path
                d="M53 52C55 36 68 24 84 24C97 24 108 34 109 48C101 51 96 59 95 68H51C51 62 52 56 53 52Z"
                fill="url(#chefHat)"
              />
              <Circle cx="64" cy="59" fill="#3b2a18" r="2.2" />
              <Circle cx="80" cy="59" fill="#3b2a18" r="2.2" />
              <Path
                d="M66 70C70 74 74 74 78 70"
                stroke="#9a4a1a"
                strokeLinecap="round"
                strokeWidth="2.5"
              />
            </G>

            <Path
              d="M44 135C44 106 56 86 78 86C100 86 112 106 112 135"
              fill="url(#jacket)"
            />
            <Rect fill="#fff7dc" height="18" rx="9" width="28" x="64" y="84" />
            <Path
              d="M107 102C123 100 132 100 147 102C146 115 141 123 133 129C121 124 114 115 107 102Z"
              fill="#f2b406"
            />
            <Path
              d="M104 102C121 92 139 88 155 89C153 104 146 114 133 122C121 119 112 112 104 102Z"
              fill="#ffd95d"
            />

            <Path
              d="M118 102C151 91 182 88 224 96C219 109 211 117 198 123C170 119 143 115 118 102Z"
              fill="url(#platter)"
            />
            <Path
              d="M156 93C169 82 190 80 205 87C215 91 219 102 214 109C206 120 182 121 167 113C154 107 149 99 156 93Z"
              fill="url(#chicken)"
            />
            <Path
              d="M174 89C180 82 187 78 194 78C200 78 205 82 208 88"
              stroke="#f1b15d"
              strokeLinecap="round"
              strokeWidth="4"
            />
            <Path
              d="M212 105C216 106 220 111 220 116"
              stroke="#f9ead1"
              strokeLinecap="round"
              strokeWidth="6"
            />
            <Path
              d="M145 99C137 96 129 94 120 93"
              stroke="#d0d7df"
              strokeLinecap="round"
              strokeWidth="5"
            />
          </Svg>
        </View>

        <View className="w-full flex-row items-center justify-between gap-3">
          <View className="flex-1">
            <View className={`self-start rounded-full bg-accent ${compact ? 'mb-1.5 px-2.5 py-1.5' : 'mb-3 px-3 py-2'}`}>
              <Text className={`font-semibold uppercase text-accent-foreground ${compact ? 'text-[8px] tracking-[1.4px]' : 'text-[10px] tracking-[2px]'}`}>
                NomNomNow
              </Text>
            </View>
            <Text className={`${compact ? 'text-base leading-5' : 'text-2xl leading-8'} font-semibold text-foreground`}>
              Fresh comfort food
            </Text>
            <Text className={`${compact ? 'mt-1 text-[11px] leading-4' : 'mt-2 text-sm leading-5'} text-foreground/70`}>
              Chef-made bites, hot off the platter and ready right now.
            </Text>
          </View>

          <View className={`items-center justify-center rounded-full bg-accent/12 ${compact ? 'h-10 w-10' : 'h-14 w-14'}`}>
            <Text className={`${compact ? 'text-xl' : 'text-2xl'}`}>🍗</Text>
          </View>
        </View>
        </View>
      </View>
    </View>
  );
}
