import { RankRow } from '@/component/atoms';
import { Avatar } from '@/component/atoms/Avatar';
import { Fonts } from '@/utils/fonts';
import { SingleImageSource, buildAvatarSource, toSingleImageSource } from '@/utils/imageSource';
import type { LeaderboardEntry } from '@/utils/leaderboard';
import { ImageSourcePropType, StyleSheet, Text, View } from 'react-native';

type RankItem = LeaderboardEntry & { avatarSource?: ImageSourcePropType };

interface CarRankViewProps {
  data?: RankItem[];
}

function getAvatarSource(item: RankItem): SingleImageSource {
  if (item.avatarSource) {
    return toSingleImageSource(item.avatarSource);
  }
  return buildAvatarSource(item.avatar);
}

function resolveDisplayName(item: RankItem) {
  const fullName = (item as RankItem & { full_name?: string | null }).full_name?.trim();
  if (fullName) return fullName;

  const name = item.name?.trim();
  if (name) return name;

  return item.nik;
}

export function CarRankView({ data = [] }: CarRankViewProps) {
  const first = data[0];
  const second = data[1];
  const third = data[2];
  const rest = data.slice(3);

  return (
    <View style={styles.box}>
      <Text style={styles.heading}>Ranking CAR</Text>

      {data.length === 0 ? (
        <Text style={styles.emptyText}>Belum ada data ranking CAR bulan ini.</Text>
      ) : (
        <>
          <View style={styles.top3}>
            <View style={styles.sideSlot}>
              {second && (
                <Avatar
                  name={resolveDisplayName(second)}
                  img={getAvatarSource(second)}
                  rank="2"
                  size="kecil"
                  ppd={second.total}
                />
              )}
            </View>

            <View style={styles.centerSlot}>
              {first && (
                <Avatar
                  name={resolveDisplayName(first)}
                  img={getAvatarSource(first)}
                  rank="1"
                  size="besar"
                  ppd={first.total}
                />
              )}
            </View>

            <View style={styles.sideSlot}>
              {third && (
                <Avatar
                  name={resolveDisplayName(third)}
                  img={getAvatarSource(third)}
                  rank="3"
                  size="kecil"
                  ppd={third.total}
                />
              )}
            </View>
          </View>

          {rest.map((item, index) => (
            <RankRow
              key={item.nik || item.id}
              rank={String(index + 4)}
              img={getAvatarSource(item)}
              name={resolveDisplayName(item)}
              ppd={item.total}
            />
          ))}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  top3: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    width: "100%",
  },
  sideSlot: {
    flex: 1,
    alignItems: "center",
    paddingTop: 18,
  },
  centerSlot: {
    flex: 1.2,
    alignItems: "center",
  },
  box: {
    flex: 1,
    marginTop: 16,
  },
  heading: {
    fontSize: 15,
    fontFamily: Fonts.bold,
    color: "#1C1C1E",
    marginBottom: 10,
  },
  emptyText: {
    fontSize: 13,
    color: "#6E6E73",
    textAlign: "center",
    paddingVertical: 24,
    fontFamily: Fonts.bold,
  },
});