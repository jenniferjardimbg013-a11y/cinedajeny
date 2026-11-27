import React, { useState } from 'react';
import * as ImagePicker from 'expo-image-picker';
import { Alert, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function Perfil({ database, user }) {
  const [avatarUri, setAvatarUri] = useState(user.avatar_uri || null);

  const initials = user.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');

  async function changeAvatar() {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Permissão necessária', 'Autorize o acesso às fotos para escolher uma imagem.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8
      });

      if (!result.canceled) {
        const uri = result.assets[0].uri;
        await database.runAsync('UPDATE users SET avatar_uri = ? WHERE id = ?', [uri, user.id]);
        setAvatarUri(uri);
      }
    } catch (error) {
      Alert.alert(
        'Erro',
        error instanceof Error ? error.message : 'Não foi possível atualizar a foto de perfil.'
      );
    }
  }

  return (
    <View style={styles.screen}>
      <Text style={styles.eyebrow}>PILOTO DA CASA</Text>
      <Text style={styles.heading}>Seu perfil</Text>

      <View style={styles.profileCard}>
        <TouchableOpacity
          style={styles.avatarButton}
          onPress={changeAvatar}
          accessibilityRole="button"
          accessibilityLabel="Alterar foto de perfil"
        >
          {avatarUri ? (
            <Image source={{ uri: avatarUri }} style={styles.avatarImage} />
          ) : (
            <View style={styles.avatar}>
              <Text style={styles.initials}>{initials}</Text>
            </View>
          )}
        </TouchableOpacity>
        <Text style={styles.avatarHint}>Toque para alterar a foto</Text>
        <Text style={styles.name}>{user.name}</Text>
        <Text style={styles.email}>{user.email}</Text>
        <View style={styles.divider} />
        <View style={styles.statusRow}>
          <View style={styles.statusDot} />
          <Text style={styles.status}>Conta salva neste dispositivo</Text>
        </View>
      </View>

      <View style={styles.note}>
        <Text style={styles.noteTitle}>Sua coleção, do seu jeito</Text>
        <Text style={styles.noteText}>
          Os carros e favoritos da sua garagem ficam associados a esta conta local.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#0B0D10',
    paddingHorizontal: 22,
    paddingTop: 48
  },
  eyebrow: {
    color: '#FF695A',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.5
  },
  heading: {
    color: '#F7F7F5',
    fontSize: 29,
    fontWeight: '900',
    marginTop: 7,
    marginBottom: 20
  },
  profileCard: {
    alignItems: 'center',
    padding: 22,
    borderRadius: 18,
    backgroundColor: '#171A1F',
    borderWidth: 1,
    borderColor: '#2A2F36'
  },
  avatarButton: {
    width: 76,
    height: 76,
    borderRadius: 38,
    overflow: 'hidden'
  },
  avatar: {
    width: 76,
    height: 76,
    borderRadius: 38,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#3A211F',
    borderWidth: 1,
    borderColor: '#67332E'
  },
  avatarImage: {
    width: 76,
    height: 76,
    borderRadius: 38
  },
  avatarHint: {
    color: '#9299A1',
    fontSize: 11,
    marginTop: 8
  },
  initials: {
    color: '#FF897E',
    fontSize: 25,
    fontWeight: '900'
  },
  name: {
    color: '#F7F7F5',
    fontSize: 20,
    fontWeight: '900',
    marginTop: 15
  },
  email: {
    color: '#A6AAB0',
    fontSize: 13,
    marginTop: 5
  },
  divider: {
    width: '100%',
    height: 1,
    backgroundColor: '#30353C',
    marginVertical: 19
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#65C98A',
    marginRight: 8
  },
  status: {
    color: '#B9BEC4',
    fontSize: 12
  },
  note: {
    padding: 17,
    marginTop: 15,
    borderRadius: 14,
    backgroundColor: '#171A1F',
    borderLeftWidth: 3,
    borderLeftColor: '#E84235'
  },
  noteTitle: {
    color: '#F7F7F5',
    fontSize: 14,
    fontWeight: '800'
  },
  noteText: {
    color: '#A6AAB0',
    fontSize: 12,
    lineHeight: 19,
    marginTop: 6
  }
});
