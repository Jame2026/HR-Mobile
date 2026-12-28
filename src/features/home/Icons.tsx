import React from 'react';
import { StyleSheet, View } from 'react-native';

interface IconProps {
  color: string;
  size?: number;
}

export function HomeIcon({ color, size = 22 }: IconProps) {
  const s = size / 24;
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={{
          width: 11 * s,
          height: 11 * s,
          borderTopWidth: 2 * s,
          borderLeftWidth: 2 * s,
          borderColor: color,
          transform: [{ rotate: '45deg' }, { translateY: 2 * s }],
        }}
      />
      <View
        style={{
          width: 14 * s,
          height: 9 * s,
          borderWidth: 2 * s,
          borderTopWidth: 0,
          borderBottomLeftRadius: 2 * s,
          borderBottomRightRadius: 2 * s,
          borderColor: color,
          marginTop: -6 * s,
        }}
      />
    </View>
  );
}

export function PinIcon({ color, size = 22 }: IconProps) {
  const s = size / 24;
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={{
          width: 14 * s,
          height: 14 * s,
          borderWidth: 2 * s,
          borderColor: color,
          borderTopLeftRadius: 7 * s,
          borderTopRightRadius: 7 * s,
          borderBottomLeftRadius: 7 * s,
          borderBottomRightRadius: 1 * s,
          transform: [{ rotate: '45deg' }],
          alignItems: 'center',
          justifyContent: 'center',
        }}>
        <View
          style={{
            width: 4 * s,
            height: 4 * s,
            borderRadius: 2 * s,
            borderWidth: 1.5 * s,
            borderColor: color,
          }}
        />
      </View>
    </View>
  );
}

export function FingerprintIcon({ color, size = 22 }: IconProps) {
  const s = size / 24;
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={{
          width: 16 * s,
          height: 18 * s,
          borderRadius: 8 * s,
          borderWidth: 1.8 * s,
          borderColor: color,
          borderBottomColor: 'transparent',
          alignItems: 'center',
          justifyContent: 'center',
        }}>
        <View
          style={{
            width: 10 * s,
            height: 12 * s,
            borderRadius: 5 * s,
            borderWidth: 1.8 * s,
            borderColor: color,
            borderBottomColor: 'transparent',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
          <View
            style={{
              width: 4 * s,
              height: 6 * s,
              borderRadius: 2 * s,
              borderWidth: 1.6 * s,
              borderColor: color,
              borderBottomColor: 'transparent',
            }}
          />
        </View>
      </View>
    </View>
  );
}

export function CalendarIcon({ color, size = 22 }: IconProps) {
  const s = size / 24;
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          width: 10 * s,
          marginBottom: -1 * s,
        }}>
        <View
          style={{
            width: 2 * s,
            height: 4 * s,
            borderRadius: 1 * s,
            backgroundColor: color,
          }}
        />
        <View
          style={{
            width: 2 * s,
            height: 4 * s,
            borderRadius: 1 * s,
            backgroundColor: color,
          }}
        />
      </View>
      <View
        style={{
          width: 16 * s,
          height: 14 * s,
          borderRadius: 3 * s,
          borderWidth: 1.8 * s,
          borderColor: color,
        }}>
        <View
          style={{
            height: 1.6 * s,
            backgroundColor: color,
            marginTop: 4 * s,
          }}
        />
      </View>
    </View>
  );
}

export function ProfileIcon({ color, size = 22 }: IconProps) {
  const s = size / 24;
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={{
          width: 8 * s,
          height: 8 * s,
          borderRadius: 4 * s,
          borderWidth: 1.8 * s,
          borderColor: color,
          marginBottom: 2 * s,
        }}
      />
      <View
        style={{
          width: 15 * s,
          height: 7 * s,
          borderTopLeftRadius: 8 * s,
          borderTopRightRadius: 8 * s,
          borderWidth: 1.8 * s,
          borderBottomWidth: 0,
          borderColor: color,
        }}
      />
    </View>
  );
}

export function SearchIcon({ color, size = 22 }: IconProps) {
  const s = size / 24;
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={{
          width: 12 * s,
          height: 12 * s,
          borderRadius: 6 * s,
          borderWidth: 1.8 * s,
          borderColor: color,
          transform: [{ translateX: -2 * s }, { translateY: -2 * s }],
        }}
      />
      <View
        style={{
          width: 6 * s,
          height: 1.8 * s,
          borderRadius: 1 * s,
          backgroundColor: color,
          transform: [
            { translateX: 4 * s },
            { translateY: -2 * s },
            { rotate: '45deg' },
          ],
        }}
      />
    </View>
  );
}

export function BellIcon({ color, size = 22 }: IconProps) {
  const s = size / 24;
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={{
          width: 13 * s,
          height: 12 * s,
          borderTopLeftRadius: 7 * s,
          borderTopRightRadius: 7 * s,
          borderWidth: 1.8 * s,
          borderColor: color,
        }}
      />
      <View
        style={{
          width: 17 * s,
          height: 1.8 * s,
          borderRadius: 1 * s,
          backgroundColor: color,
          marginTop: -1 * s,
        }}
      />
      <View
        style={{
          width: 4 * s,
          height: 2.5 * s,
          borderBottomLeftRadius: 2 * s,
          borderBottomRightRadius: 2 * s,
          backgroundColor: color,
          marginTop: 1 * s,
        }}
      />
    </View>
  );
}

export function ClockIcon({ color, size = 18 }: IconProps) {
  const s = size / 24;
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={{
          width: 18 * s,
          height: 18 * s,
          borderRadius: 9 * s,
          borderWidth: 1.8 * s,
          borderColor: color,
          alignItems: 'center',
          justifyContent: 'center',
        }}>
        <View
          style={{
            position: 'absolute',
            width: 1.8 * s,
            height: 5.5 * s,
            backgroundColor: color,
            top: 3.5 * s,
            borderRadius: 1 * s,
          }}
        />
        <View
          style={{
            position: 'absolute',
            width: 4.5 * s,
            height: 1.8 * s,
            backgroundColor: color,
            left: 8 * s,
            borderRadius: 1 * s,
          }}
        />
      </View>
    </View>
  );
}

export function MegaphoneIcon({ color, size = 22 }: IconProps) {
  const s = size / 24;
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={{
          width: 14 * s,
          height: 10 * s,
          borderWidth: 1.8 * s,
          borderColor: color,
          borderRadius: 2 * s,
          transform: [{ skewY: '-12deg' }],
        }}
      />
      <View
        style={{
          width: 4 * s,
          height: 4 * s,
          borderLeftWidth: 1.8 * s,
          borderBottomWidth: 1.8 * s,
          borderColor: color,
          alignSelf: 'flex-start',
          marginLeft: 5 * s,
          marginTop: -1 * s,
        }}
      />
    </View>
  );
}

export function DoorIcon({ color, size = 22 }: IconProps) {
  const s = size / 24;
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={{
          width: 12 * s,
          height: 16 * s,
          borderWidth: 1.8 * s,
          borderColor: color,
          borderTopLeftRadius: 2 * s,
          borderTopRightRadius: 2 * s,
          justifyContent: 'center',
          alignItems: 'flex-end',
          paddingRight: 2 * s,
        }}>
        <View
          style={{
            width: 2.2 * s,
            height: 2.2 * s,
            borderRadius: 1.1 * s,
            backgroundColor: color,
          }}
        />
      </View>
    </View>
  );
}

export function GraduationIcon({ color, size = 22 }: IconProps) {
  const s = size / 24;
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={{
          width: 12 * s,
          height: 12 * s,
          borderWidth: 1.8 * s,
          borderColor: color,
          transform: [{ rotate: '45deg' }, { scaleY: 0.65 }],
        }}
      />
      <View
        style={{
          width: 10 * s,
          height: 5 * s,
          borderWidth: 1.8 * s,
          borderTopWidth: 0,
          borderColor: color,
          borderBottomLeftRadius: 3 * s,
          borderBottomRightRadius: 3 * s,
          marginTop: -3 * s,
        }}
      />
    </View>
  );
}

export function CheckSquareIcon({ color, size = 22 }: IconProps) {
  const s = size / 24;
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={{
          width: 16 * s,
          height: 16 * s,
          borderRadius: 3 * s,
          borderWidth: 1.8 * s,
          borderColor: color,
          alignItems: 'center',
          justifyContent: 'center',
        }}>
        <View
          style={{
            width: 8 * s,
            height: 4.5 * s,
            borderLeftWidth: 1.8 * s,
            borderBottomWidth: 1.8 * s,
            borderColor: color,
            transform: [{ rotate: '-45deg' }, { translateY: -1 * s }],
          }}
        />
      </View>
    </View>
  );
}

export function SignInGlyph({ color, size = 16 }: IconProps) {
  const s = size / 24;
  return (
    <View style={[styles.center, { width: size, height: size }]}>
      <View
        style={{
          width: 14 * s,
          height: 16 * s,
          borderWidth: 2 * s,
          borderLeftWidth: 0,
          borderColor: color,
          borderTopRightRadius: 3 * s,
          borderBottomRightRadius: 3 * s,
          marginLeft: 4 * s,
          justifyContent: 'center',
        }}>
        <View
          style={{
            width: 10 * s,
            height: 2 * s,
            backgroundColor: color,
            marginLeft: -7 * s,
          }}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
