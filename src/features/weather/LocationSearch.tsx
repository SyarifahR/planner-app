import { MaterialIcons } from '@expo/vector-icons';
import { Fragment, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { TextButton } from '@/components/Buttons';
import { Card } from '@/components/Card';
import { Divider } from '@/components/Divider';
import { FormScreen } from '@/components/FormScreen';
import { TextField } from '@/components/TextField';
import { DEFAULT_LOCATION, WeatherLocation } from '@/store/settingsStore';
import { iconSize, sizes, spacing, useTheme } from '@/theme';

import { searchPlaces, WeatherRequestError } from './weatherApi';
import { locationKey, Place } from './weatherLogic';

const DEBOUNCE_MS = 400;

type SearchState =
  | { kind: 'idle' }
  | { kind: 'searching' }
  | { kind: 'done'; places: Place[] }
  | { kind: 'failed'; offline: boolean };

type LocationSearchProps = {
  current: WeatherLocation;
  onPick: (location: WeatherLocation) => void;
  onClose: () => void;
};

export function LocationSearch({ current, onPick, onClose }: LocationSearchProps) {
  const { colors } = useTheme();
  const [query, setQuery] = useState('');
  const [state, setState] = useState<SearchState>({ kind: 'idle' });
  const [attempt, setAttempt] = useState(0);
  const trimmed = query.trim();

  useEffect(() => {
    if (trimmed.length < 2) return;
    let cancelled = false;
    const timer = setTimeout(() => {
      setState({ kind: 'searching' });
      searchPlaces(trimmed)
        .then((places) => {
          if (!cancelled) setState({ kind: 'done', places });
        })
        .catch((error) => {
          if (!cancelled) {
            setState({
              kind: 'failed',
              offline: error instanceof WeatherRequestError && error.kind === 'offline',
            });
          }
        });
    }, DEBOUNCE_MS);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [trimmed, attempt]);

  const shown: SearchState = trimmed.length < 2 ? { kind: 'idle' } : state;
  const isDefault = locationKey(current) === locationKey(DEFAULT_LOCATION);

  return (
    <FormScreen title="Weather location" onClose={onClose}>
      <View style={styles.current}>
        <MaterialIcons name="place" size={iconSize.inline} color={colors.primary} />
        <AppText variant="bodySmall" color="textSecondary" style={styles.flex}>
          Now showing weather for{' '}
          <AppText variant="bodySmall" color="textPrimary">
            {current.name}
          </AppText>
        </AppText>
      </View>

      <TextField
        label="Search for a city or town"
        placeholder="Penang, Johor Bahru, Kota Kinabalu…"
        value={query}
        onChangeText={setQuery}
        autoFocus
        autoCorrect={false}
        returnKeyType="search"
      />

      {shown.kind === 'searching' ? (
        <View style={styles.status}>
          <ActivityIndicator size="small" color={colors.primary} />
          <AppText variant="bodySmall" color="textSecondary">
            Searching…
          </AppText>
        </View>
      ) : null}

      {shown.kind === 'failed' ? (
        <View style={styles.status}>
          <AppText variant="bodySmall" color="error" style={styles.flex}>
            {shown.offline
              ? 'You’re offline. Connect to the internet to search.'
              : 'Search isn’t working right now.'}
          </AppText>
          <TextButton label="Try again" onPress={() => setAttempt((n) => n + 1)} />
        </View>
      ) : null}

      {shown.kind === 'done' && shown.places.length === 0 ? (
        <AppText variant="bodySmall" color="textSecondary">
          No places found for “{trimmed}”. Try another spelling.
        </AppText>
      ) : null}

      {shown.kind === 'done' && shown.places.length > 0 ? (
        <Card style={styles.results}>
          {shown.places.map((place, index) => (
            <Fragment key={place.id}>
              {index > 0 ? <Divider inset={iconSize.list + spacing.lg} /> : null}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={[place.name.split(',')[0], place.detail]
                  .filter(Boolean)
                  .join(', ')}
                accessibilityHint="Uses this place for the weather"
                onPress={() =>
                  onPick({
                    name: place.name,
                    latitude: place.latitude,
                    longitude: place.longitude,
                  })
                }
                style={({ pressed }) => [styles.row, pressed && styles.pressed]}
              >
                <MaterialIcons name="place" size={iconSize.list} color={colors.accent} />
                <View style={styles.flex}>
                  <AppText variant="body" numberOfLines={1}>
                    {place.name.split(',')[0]}
                  </AppText>
                  {place.detail ? (
                    <AppText variant="caption" color="textSecondary" numberOfLines={1}>
                      {place.detail}
                    </AppText>
                  ) : null}
                </View>
              </Pressable>
            </Fragment>
          ))}
        </Card>
      ) : null}

      {!isDefault ? (
        <TextButton
          label={`Use ${DEFAULT_LOCATION.name} (default)`}
          icon="my-location"
          onPress={() => onPick(DEFAULT_LOCATION)}
          style={styles.reset}
        />
      ) : null}
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  current: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  flex: {
    flex: 1,
  },
  status: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: sizes.rowMin,
  },
  results: {
    paddingVertical: spacing.xs,
  },
  row: {
    minHeight: sizes.rowMin,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    paddingVertical: spacing.sm,
  },
  pressed: {
    opacity: 0.6,
  },
  reset: {
    alignSelf: 'flex-start',
  },
});
