import React from 'react';
import { Ionicons } from '@expo/vector-icons';
import * as Speech from 'expo-speech';
import {
  Image,
  Linking,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';

import { getCarImageSource } from './carCatalog';

export default function Detalhes({ route }) {
  const { car } = route.params;
  const imageSource = getCarImageSource(car.image_uri);
  const videoUrl =
    car.video_url ||
    `https://www.youtube.com/results?search_query=${encodeURIComponent(`${car.make} ${car.name}`)}`;

  async function openUrl(url) {
    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert('Link indisponível', 'Não foi possível abrir este link.');
    }
  }

  function readDetails() {
    Speech.stop();
    Speech.speak(
      `${car.name}, da marca ${car.make}. Ano ${car.year}, com ${car.power_hp} cavalos. ${
        car.description || 'Um carro da sua coleção.'
      }`,
      { language: 'pt-BR', pitch: 1, rate: 0.9 }
    );
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.card}>
        {imageSource ? (
          <Image source={imageSource} style={styles.carImage} />
        ) : (
          <View style={[styles.carImage, styles.imagePlaceholder]}>
            <Ionicons name="car-sport-outline" size={64} color="#7E858D" />
          </View>
        )}

        <Text style={styles.eyebrow}>{car.category.toUpperCase()}</Text>
        <Text style={styles.make}>{car.make.toUpperCase()}</Text>
        <Text style={styles.title}>{car.name}</Text>

        <View style={styles.specGrid}>
          <View style={styles.spec}>
            <Text style={styles.specValue}>{car.year}</Text>
            <Text style={styles.specLabel}>ANO</Text>
          </View>
          <View style={styles.specDivider} />
          <View style={styles.spec}>
            <Text style={styles.specValue}>{car.power_hp}</Text>
            <Text style={styles.specLabel}>CAVALOS</Text>
          </View>
          <View style={styles.specDivider} />
          <View style={styles.spec}>
            <Text style={styles.specValue}>#{car.id}</Text>
            <Text style={styles.specLabel}>NA GARAGEM</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Sobre a máquina</Text>
        <Text style={styles.description}>
          {car.description || 'Nenhuma descrição foi adicionada para este carro.'}
        </Text>

        <TouchableOpacity style={styles.speechButton} onPress={readDetails}>
          <Ionicons name="volume-high-outline" size={20} color="#FFFFFF" style={styles.speechIcon} />
          <Text style={styles.speechText}>Ouvir descrição</Text>
        </TouchableOpacity>
        <Text style={styles.hint}>A descrição será lida em voz alta em português.</Text>

        {car.link_url || videoUrl ? (
          <View style={styles.linksRow}>
            {car.link_url ? (
              <TouchableOpacity
                style={styles.linkButton}
                onPress={() => openUrl(car.link_url)}
              >
                <Text style={styles.linkButtonText}>Abrir ficha</Text>
              </TouchableOpacity>
            ) : null}
            <TouchableOpacity
              style={[styles.linkButton, styles.videoButton]}
              onPress={() => openUrl(videoUrl)}
            >
              <Text style={styles.linkButtonText}>Ver vídeo</Text>
            </TouchableOpacity>
          </View>
        ) : null}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#0B0D10'
  },
  content: {
    padding: 18,
    paddingBottom: 32
  },
  card: {
    padding: 12,
    borderRadius: 19,
    backgroundColor: '#171A1F',
    borderWidth: 1,
    borderColor: '#2A2F36'
  },
  carImage: {
    width: '100%',
    height: 245,
    borderRadius: 13,
    resizeMode: 'cover',
    backgroundColor: '#22252A'
  },
  imagePlaceholder: {
    alignItems: 'center',
    justifyContent: 'center'
  },
  eyebrow: {
    color: '#FF695A',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.4,
    marginTop: 19
  },
  make: {
    color: '#A6AAB0',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.5,
    marginTop: 12
  },
  title: {
    color: '#F7F7F5',
    fontSize: 27,
    fontWeight: '900',
    lineHeight: 33,
    marginTop: 3
  },
  specGrid: {
    minHeight: 75,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: '#20242A',
    borderRadius: 12,
    marginTop: 18,
    marginBottom: 22
  },
  spec: {
    flex: 1,
    alignItems: 'center'
  },
  specValue: {
    color: '#F7F7F5',
    fontSize: 18,
    fontWeight: '900'
  },
  specLabel: {
    color: '#9299A1',
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 0.8,
    marginTop: 4
  },
  specDivider: {
    width: 1,
    height: 32,
    backgroundColor: '#3A4048'
  },
  sectionTitle: {
    color: '#F7F7F5',
    fontSize: 18,
    fontWeight: '900',
    marginBottom: 8
  },
  description: {
    color: '#B8BDC3',
    fontSize: 14,
    lineHeight: 22
  },
  speechButton: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 11,
    backgroundColor: '#E84235',
    marginTop: 22
  },
  speechIcon: {
    marginRight: 9
  },
  speechText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '900'
  },
  hint: {
    color: '#80868E',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 10
  },
  linksRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 18
  },
  linkButton: {
    flex: 1,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 11,
    backgroundColor: '#2A3037',
    borderWidth: 1,
    borderColor: '#414851'
  },
  videoButton: {
    backgroundColor: '#E84235',
    borderColor: '#E84235'
  },
  linkButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '900'
  }
});
