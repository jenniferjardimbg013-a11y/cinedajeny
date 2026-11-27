import React from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function Configuracoes({ user, onLogout }) {
  function confirmLogout() {
    Alert.alert('Sair da conta', 'Deseja voltar para a tela de acesso?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Sair', style: 'destructive', onPress: onLogout }
    ]);
  }

  return (
    <View style={styles.screen}>
      <Text style={styles.eyebrow}>APEX GARAGE</Text>
      <Text style={styles.heading}>Ajustes</Text>

      <View style={styles.card}>
        <Text style={styles.label}>CONTA CONECTADA</Text>
        <Text style={styles.value}>{user.name}</Text>
        <Text style={styles.secondary}>{user.email}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>ARMAZENAMENTO</Text>
        <Text style={styles.value}>SQLite no dispositivo</Text>
        <Text style={styles.secondary}>
          Sua conta, coleção de carros e favoritos ficam salvos localmente.
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>ACESSIBILIDADE</Text>
        <Text style={styles.value}>Leitura por voz</Text>
        <Text style={styles.secondary}>
          Abra a ficha de um carro e use “Ouvir descrição”.
        </Text>
      </View>

      <TouchableOpacity style={styles.logoutButton} onPress={confirmLogout}>
        <Text style={styles.logoutText}>Sair da conta</Text>
      </TouchableOpacity>
      <Text style={styles.version}>Versão 1.0.0 • Projeto acadêmico</Text>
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
    marginBottom: 19
  },
  card: {
    padding: 16,
    marginBottom: 11,
    backgroundColor: '#171A1F',
    borderRadius: 13,
    borderWidth: 1,
    borderColor: '#2A2F36'
  },
  label: {
    color: '#FF695A',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.2
  },
  value: {
    color: '#F7F7F5',
    fontSize: 14,
    fontWeight: '800',
    marginTop: 7
  },
  secondary: {
    color: '#A6AAB0',
    fontSize: 12,
    lineHeight: 18,
    marginTop: 4
  },
  logoutButton: {
    minHeight: 50,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#69312D',
    borderRadius: 11,
    backgroundColor: '#2A1B1A',
    marginTop: 8
  },
  logoutText: {
    color: '#FF897E',
    fontSize: 14,
    fontWeight: '900'
  },
  version: {
    color: '#747B83',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 15
  }
});
