import React, { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';

import { authenticateUser, registerUser } from './database';

export default function Auth({ database, onAuthenticated }) {
  const [isRegistering, setIsRegistering] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit() {
    setError('');

    if (!email.trim() || !password) {
      setError('Preencha seu e-mail e sua senha.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Digite um endereço de e-mail válido.');
      return;
    }

    if (isRegistering && !name.trim()) {
      setError('Digite seu nome para criar a conta.');
      return;
    }

    if (isRegistering && password.length < 6) {
      setError('A senha precisa ter pelo menos 6 caracteres.');
      return;
    }

    setIsSubmitting(true);

    try {
      if (isRegistering) {
        const user = await registerUser(database, name, email, password);
        onAuthenticated(user);
      } else {
        const user = await authenticateUser(database, email, password);

        if (!user) {
          setError('E-mail ou senha incorretos.');
          return;
        }

        onAuthenticated(user);
      }
    } catch (submitError) {
      const message =
        submitError instanceof Error ? submitError.message : 'Não foi possível concluir o acesso.';
      setError(
        message.includes('UNIQUE constraint failed: users.email')
          ? 'Este e-mail já possui uma conta. Entre com sua senha.'
          : `Não foi possível concluir: ${message}`
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function toggleMode() {
    setIsRegistering((current) => !current);
    setError('');
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.brandMark}>
          <Ionicons name="flag" size={32} color="#FF695A" />
        </View>
        <Text style={styles.eyebrow}>APEX GARAGE • GARAGEM DE PERFORMANCE</Text>
        <Text style={styles.title}>
          {isRegistering ? 'Crie sua conta' : 'Sua próxima volta começa aqui'}
        </Text>
        <Text style={styles.subtitle}>
          {isRegistering
            ? 'Monte sua coleção e guarde seus carros favoritos.'
            : 'Entre para explorar e organizar sua coleção de carros.'}
        </Text>

        <View style={styles.form}>
          {isRegistering ? (
            <TextInput
              style={styles.input}
              placeholder="Seu nome"
              placeholderTextColor="#7E858D"
              value={name}
              onChangeText={setName}
              autoCapitalize="words"
              textContentType="name"
              accessibilityLabel="Seu nome"
            />
          ) : null}
          <TextInput
            style={styles.input}
            placeholder="E-mail"
            placeholderTextColor="#7E858D"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            textContentType="emailAddress"
            accessibilityLabel="E-mail"
          />
          <TextInput
            style={styles.input}
            placeholder="Senha"
            placeholderTextColor="#7E858D"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            textContentType={isRegistering ? 'newPassword' : 'password'}
            accessibilityLabel="Senha"
          />

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <TouchableOpacity
            style={[styles.primaryButton, isSubmitting && styles.disabledButton]}
            onPress={handleSubmit}
            disabled={isSubmitting}
            activeOpacity={0.85}
          >
            {isSubmitting ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.primaryButtonText}>
                {isRegistering ? 'Criar minha conta' : 'Entrar na garagem'}
              </Text>
            )}
          </TouchableOpacity>
        </View>

        <TouchableOpacity onPress={toggleMode} style={styles.switchButton}>
          <Text style={styles.switchText}>
            {isRegistering ? 'Já tem uma conta? ' : 'Ainda não tem conta? '}
            <Text style={styles.switchHighlight}>
              {isRegistering ? 'Entrar' : 'Cadastre-se'}
            </Text>
          </Text>
        </TouchableOpacity>
        <Text style={styles.footer}>Seus dados ficam salvos neste dispositivo.</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0B0D10'
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingTop: 46,
    paddingBottom: 30
  },
  brandMark: {
    width: 58,
    height: 58,
    borderRadius: 18,
    backgroundColor: '#271816',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 25
  },
  eyebrow: {
    color: '#FF695A',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1.8
  },
  title: {
    color: '#F7F7F5',
    fontSize: 34,
    fontWeight: '900',
    lineHeight: 40,
    marginTop: 12
  },
  subtitle: {
    color: '#A6AAB0',
    fontSize: 15,
    lineHeight: 23,
    marginTop: 10,
    marginBottom: 28
  },
  form: {
    gap: 13
  },
  input: {
    minHeight: 54,
    color: '#F5F5F4',
    backgroundColor: '#171A1F',
    borderWidth: 1,
    borderColor: '#30353C',
    borderRadius: 13,
    paddingHorizontal: 16,
    fontSize: 15
  },
  error: {
    color: '#FF8D82',
    fontSize: 13,
    lineHeight: 19
  },
  primaryButton: {
    minHeight: 54,
    borderRadius: 13,
    backgroundColor: '#E84235',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4
  },
  disabledButton: {
    opacity: 0.65
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '900'
  },
  switchButton: {
    alignSelf: 'center',
    paddingVertical: 20
  },
  switchText: {
    color: '#B7BBC0',
    fontSize: 14
  },
  switchHighlight: {
    color: '#FF695A',
    fontWeight: '800'
  },
  footer: {
    color: '#747B83',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 10
  }
});
