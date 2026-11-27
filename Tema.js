import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

const features = [
  {
    title: '🗂️  Garagem pessoal',
    text: 'Cadastre, edite, consulte e remova carros da sua coleção.'
  },
  {
    title: '💾  Banco local',
    text: 'SQLite relaciona cada carro à conta que o cadastrou.'
  },
  {
    title: '🔊  Acessibilidade',
    text: 'Ouça a ficha dos carros com leitura de texto em português.'
  },
  {
    title: '🧭  Navegação completa',
    text: 'Acesse as áreas do app pelo menu lateral e pelas abas inferiores.'
  }
];

export default function Tema() {
  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.eyebrow}>APEX GARAGE • EDIÇÃO 01</Text>
      <Text style={styles.title}>Feito para quem ama velocidade.</Text>
      <Text style={styles.intro}>
        Uma garagem digital para organizar carros de corrida e máquinas de alta performance.
      </Text>

      {features.map((feature) => (
        <View key={feature.title} style={styles.featureCard}>
          <Text style={styles.featureTitle}>{feature.title}</Text>
          <Text style={styles.featureText}>{feature.text}</Text>
        </View>
      ))}

      <Text style={styles.footer}>PROJETO ACADÊMICO • REACT NATIVE + EXPO</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#0B0D10'
  },
  content: {
    padding: 22,
    paddingTop: 27,
    paddingBottom: 35
  },
  eyebrow: {
    color: '#FF695A',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.4
  },
  title: {
    color: '#F7F7F5',
    fontSize: 31,
    fontWeight: '900',
    lineHeight: 37,
    marginTop: 10
  },
  intro: {
    color: '#A6AAB0',
    fontSize: 14,
    lineHeight: 22,
    marginTop: 9,
    marginBottom: 19
  },
  featureCard: {
    padding: 17,
    marginBottom: 11,
    backgroundColor: '#171A1F',
    borderWidth: 1,
    borderColor: '#2A2F36',
    borderRadius: 14
  },
  featureTitle: {
    color: '#F7F7F5',
    fontSize: 14,
    fontWeight: '900'
  },
  featureText: {
    color: '#A6AAB0',
    fontSize: 12,
    lineHeight: 19,
    marginTop: 7
  },
  footer: {
    color: '#747B83',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
    marginTop: 12
  }
});
