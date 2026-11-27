import 'react-native-gesture-handler';
import React, { useEffect, useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import Auth from './Auth';
import { openDatabase } from './database';
import Home from './Home';
import Perfil from './Perfil';
import Configuracoes from './Configuracoes';

const Tabs = createBottomTabNavigator();

export default function App() {
  const [database, setDatabase] = useState(null);
  const [user, setUser] = useState(null);
  const [databaseError, setDatabaseError] = useState('');

  async function initializeDatabase() {
    setDatabaseError('');

    try {
      const openedDatabase = await openDatabase();
      setDatabase(openedDatabase);
    } catch (error) {
      setDatabaseError(
        error instanceof Error ? error.message : 'Erro inesperado ao abrir o banco de dados.'
      );
    }
  }

  useEffect(() => {
    let active = true;

    openDatabase()
      .then((openedDatabase) => {
        if (active) {
          setDatabase(openedDatabase);
        }
      })
      .catch((error) => {
        if (active) {
          setDatabaseError(
            error instanceof Error ? error.message : 'Erro inesperado ao abrir o banco de dados.'
          );
        }
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <NavigationContainer>
      {databaseError ? (
        <View style={styles.stateScreen}>
          <Text style={styles.stateTitle}>Não foi possível abrir a garagem</Text>
          <Text style={styles.stateMessage}>{databaseError}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={initializeDatabase}>
            <Text style={styles.retryText}>Tentar novamente</Text>
          </TouchableOpacity>
        </View>
      ) : !database ? (
        <View style={styles.stateScreen}>
          <ActivityIndicator size="large" color="#FF4D3D" />
          <Text style={styles.stateMessage}>Preparando sua garagem...</Text>
        </View>
      ) : user ? (
        <Tabs.Navigator
          screenOptions={{
            headerShown: false,
            tabBarActiveTintColor: '#FF5948',
            tabBarInactiveTintColor: '#879097',
            tabBarStyle: styles.tabBar,
            tabBarLabelStyle: styles.tabLabel
          }}
        >
          <Tabs.Screen
            name="Home"
            options={{
              title: 'Garagem',
              tabBarLabel: 'Garagem',
              tabBarIcon: ({ color, size }) => (
                <Ionicons name="car-sport" size={size} color={color} />
              )
            }}
          >
            {() => <Home database={database} user={user} />}
          </Tabs.Screen>
          <Tabs.Screen
            name="Perfil"
            options={{
              title: 'Perfil',
              tabBarIcon: ({ color, size }) => (
                <Ionicons name="person" size={size} color={color} />
              )
            }}
          >
            {() => <Perfil database={database} user={user} />}
          </Tabs.Screen>
          <Tabs.Screen
            name="Configuracoes"
            options={{
              title: 'Ajustes',
              tabBarIcon: ({ color, size }) => (
                <Ionicons name="settings" size={size} color={color} />
              )
            }}
          >
            {() => (
              <Configuracoes
                user={user}
                onLogout={() => setUser(null)}
              />
            )}
          </Tabs.Screen>
        </Tabs.Navigator>
      ) : (
        <Auth database={database} onAuthenticated={setUser} />
      )}
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  stateScreen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0B0D10',
    padding: 28
  },
  stateTitle: {
    color: '#F5F5F4',
    fontSize: 22,
    fontWeight: '800',
    textAlign: 'center'
  },
  stateMessage: {
    color: '#A5A9AE',
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 23,
    marginTop: 14
  },
  retryButton: {
    backgroundColor: '#E84235',
    borderRadius: 12,
    marginTop: 22,
    paddingHorizontal: 20,
    paddingVertical: 13
  },
  retryText: {
    color: '#FFFFFF',
    fontWeight: '800'
  },
  tabBar: {
    height: 62,
    paddingTop: 7,
    paddingBottom: 8,
    backgroundColor: '#15181C',
    borderTopColor: '#282D33'
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '700'
  }
});
