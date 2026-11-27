import React from 'react';
import { Ionicons } from '@expo/vector-icons';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { getFocusedRouteNameFromRoute } from '@react-navigation/native';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import Detalhes from './Detalhes';
import GarageList from './Lista';
import Tema from './Tema';

const Drawer = createDrawerNavigator();
const Stack = createNativeStackNavigator();
const theme = {
  background: '#0B0D10',
  panel: '#171A1F',
  border: '#2A2F36',
  text: '#F7F7F5',
  muted: '#A6AAB0',
  accent: '#FF695A'
};

function GarageNavigator({ database, user, onlyFavorites = false }) {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        headerStyle: { backgroundColor: '#111418' },
        headerTintColor: theme.text,
        headerTitleStyle: { fontWeight: '800' },
        contentStyle: { backgroundColor: theme.background }
      }}
    >
      <Stack.Screen name="Lista" options={{ title: onlyFavorites ? 'Favoritos' : 'Minha garagem' }}>
        {(props) => (
          <GarageList
            {...props}
            database={database}
            user={user}
            onlyFavorites={onlyFavorites}
          />
        )}
      </Stack.Screen>
      <Stack.Screen
        name="Detalhes"
        component={Detalhes}
        options={{ headerShown: true, title: 'Ficha do carro' }}
      />
    </Stack.Navigator>
  );
}

function Categories({ navigation }) {
  const categories = [
    { title: 'Protótipo de pista', detail: 'Máquinas construídas para o circuito', icon: 'flag-outline' },
    { title: 'Superesportivo', detail: 'Performance e design para as ruas', icon: 'flash-outline' },
    { title: 'GT', detail: 'Gran turismo e carros de competição', icon: 'car-sport-outline' },
    { title: 'Rally', detail: 'Potência para qualquer terreno', icon: 'speedometer-outline' }
  ];

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.eyebrow}>EXPLORE SUA COLEÇÃO</Text>
      <Text style={styles.title}>Categorias</Text>
      <Text style={styles.description}>
        Escolha uma categoria para encontrar as máquinas da sua garagem.
      </Text>

      {categories.map((category) => (
        <TouchableOpacity
          key={category.title}
          style={styles.categoryCard}
          activeOpacity={0.85}
          onPress={() =>
            navigation.navigate('Garagem', {
              screen: 'Lista',
              params: { category: category.title }
            })
          }
        >
          <Ionicons name={category.icon} size={25} color={theme.accent} style={styles.categoryIcon} />
          <View style={styles.categoryCopy}>
            <Text style={styles.categoryTitle}>{category.title}</Text>
            <Text style={styles.categoryDetail}>{category.detail}</Text>
          </View>
          <Ionicons name="chevron-forward" size={22} color={theme.accent} style={styles.chevron} />
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

export default function Home({ database, user }) {
  return (
    <Drawer.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: '#111418',
          borderBottomColor: theme.border,
          borderBottomWidth: 1
        },
        headerTintColor: theme.text,
        headerTitleStyle: { fontWeight: '800' },
        drawerStyle: { backgroundColor: '#14171B', width: 292 },
        drawerActiveTintColor: theme.accent,
        drawerInactiveTintColor: '#D5D7D9',
        drawerActiveBackgroundColor: '#28201F',
        drawerLabelStyle: { fontSize: 14, fontWeight: '700' },
        drawerItemStyle: { borderRadius: 10, marginHorizontal: 9, marginVertical: 3 },
        sceneStyle: { backgroundColor: theme.background }
      }}
    >
      <Drawer.Screen
        name="Garagem"
        options={({ route }) => ({
          title: 'Minha garagem',
          drawerLabel: 'Minha garagem',
          drawerIcon: ({ color, size }) => <Ionicons name="car-sport-outline" size={size} color={color} />,
          headerShown: getFocusedRouteNameFromRoute(route) !== 'Detalhes'
        })}
      >
        {() => <GarageNavigator database={database} user={user} />}
      </Drawer.Screen>
      <Drawer.Screen
        name="Favoritos"
        options={({ route }) => ({
          title: 'Favoritos',
          drawerLabel: 'Favoritos',
          drawerIcon: ({ color, size }) => <Ionicons name="star-outline" size={size} color={color} />,
          headerShown: getFocusedRouteNameFromRoute(route) !== 'Detalhes'
        })}
      >
        {() => <GarageNavigator database={database} user={user} onlyFavorites />}
      </Drawer.Screen>
      <Drawer.Screen
        name="Categorias"
        component={Categories}
        options={{
          title: 'Categorias',
          drawerIcon: ({ color, size }) => <Ionicons name="grid-outline" size={size} color={color} />
        }}
      />
      <Drawer.Screen
        name="Sobre"
        component={Tema}
        options={{
          title: 'Sobre o app',
          drawerIcon: ({ color, size }) => <Ionicons name="information-circle-outline" size={size} color={color} />
        }}
      />
    </Drawer.Navigator>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: theme.background
  },
  content: {
    padding: 21,
    paddingTop: 24,
    paddingBottom: 36
  },
  eyebrow: {
    color: theme.accent,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.5
  },
  title: {
    color: theme.text,
    fontSize: 29,
    fontWeight: '900',
    marginTop: 7
  },
  description: {
    color: theme.muted,
    fontSize: 14,
    lineHeight: 21,
    marginTop: 7,
    marginBottom: 19
  },
  categoryCard: {
    minHeight: 78,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    marginBottom: 11,
    backgroundColor: theme.panel,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 14
  },
  categoryIcon: {
    width: 42
  },
  categoryCopy: {
    flex: 1
  },
  categoryTitle: {
    color: theme.text,
    fontSize: 14,
    fontWeight: '800'
  },
  categoryDetail: {
    color: theme.muted,
    fontSize: 11,
    marginTop: 4
  },
  chevron: {
    marginLeft: 8
  }
});
