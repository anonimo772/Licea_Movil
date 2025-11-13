import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, StyleSheet, ScrollView, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import axios from 'axios';
import { registerApi } from '../../services/authApi';

export default function RegisterScreen() {
  const navigation = useNavigation();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [institutionId, setInstitutionId] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [privacyConsent, setPrivacyConsent] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [institutions, setInstitutions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchInstitutions = async () => {
      try {
        const baseURL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3001/api';
        const response = await axios.get(`${baseURL}/institutions`);
        setInstitutions(response.data.data || []);
      } catch (err) {
        console.error('Error fetching institutions', err);
      }
    };

    fetchInstitutions();
  }, []);

  const validate = () => {
    if (!name) return 'El nombre es requerido';
    if (name.length < 2) return 'El nombre debe tener al menos 2 caracteres';

    if (!email) return 'El correo electrónico es requerido';
    const emailRegex = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i;
    if (!emailRegex.test(email)) return 'Correo electrónico inválido';

    if (!institutionId) return 'La institución es requerida';

    if (!password) return 'La contraseña es requerida';
    if (password.length < 8) return 'La contraseña debe tener al menos 8 caracteres';

    if (password !== confirmPassword) return 'Las contraseñas no coinciden';

    if (!privacyConsent) return 'Debes aceptar la política de privacidad';
    if (!termsAccepted) return 'Debes aceptar los términos de servicio';

    return '';
  };

  const handleRegister = async () => {
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const data = await registerApi({
        name,
        email,
        password,
        institution_id: parseInt(institutionId, 10),
        privacyConsent,
        termsAccepted,
      });

      if (data?.success) {
        Alert.alert(
          'Registro exitoso',
          'Por favor revisa tu correo para verificar tu cuenta.',
          [
            {
              text: 'Ir a iniciar sesión',
              onPress: () => navigation.navigate('Login'),
            },
          ]
        );
      } else {
        setError(data?.message || 'Error en el registro');
      }
    } catch (err) {
      setError(err?.response?.data?.message || err.message || 'Error en el registro');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>Crear cuenta</Text>
        <Text style={styles.inlineText}>¿Ya tienes cuenta?</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Login')}>
          <Text style={styles.link}>Inicia sesión aquí</Text>
        </TouchableOpacity>

        {error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}

        <View style={styles.field}>
          <Text style={styles.label}>Nombre completo</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Ingresa tu nombre completo"
            style={styles.input}
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Correo electrónico</Text>
          <TextInput
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            placeholder="Ingresa tu correo electrónico"
            style={styles.input}
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Institución educativa (ID)</Text>
          {/* En móvil simple usamos un input numérico.
              Si quieres, se puede cambiar por un picker nativo con la lista de institutions. */}
          <TextInput
            value={institutionId}
            onChangeText={setInstitutionId}
            keyboardType="numeric"
            placeholder="ID de la institución"
            style={styles.input}
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Contraseña</Text>
          <TextInput
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            placeholder="Crea una contraseña segura"
            style={styles.input}
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Confirmar contraseña</Text>
          <TextInput
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
            placeholder="Confirma tu contraseña"
            style={styles.input}
          />
        </View>

        <TouchableOpacity
          style={styles.checkboxRow}
          onPress={() => setPrivacyConsent(!privacyConsent)}
        >
          <View style={[styles.checkbox, privacyConsent && styles.checkboxChecked]} />
          <Text style={styles.checkboxLabel}>Acepto la Política de Privacidad</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.checkboxRow}
          onPress={() => setTermsAccepted(!termsAccepted)}
        >
          <View style={[styles.checkbox, termsAccepted && styles.checkboxChecked]} />
          <Text style={styles.checkboxLabel}>Acepto los Términos de Servicio</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, isLoading && styles.buttonDisabled]}
          onPress={handleRegister}
          disabled={isLoading}
        >
          {isLoading ? (
            <>
              <ActivityIndicator color="#fff" style={{ marginRight: 8 }} />
              <Text style={styles.buttonText}>Creando cuenta...</Text>
            </>
          ) : (
            <Text style={styles.buttonText}>Crear cuenta</Text>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: '#f3f4ff',
    flexGrow: 1,
    justifyContent: 'center',
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 24,
    padding: 24,
    elevation: 4,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
  },
  inlineText: {
    textAlign: 'center',
    color: '#4b5563',
  },
  link: {
    textAlign: 'center',
    color: '#1d4ed8',
    fontWeight: '600',
    marginBottom: 16,
  },
  field: {
    marginBottom: 12,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
    color: '#374151',
  },
  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 6,
  },
  checkbox: {
    width: 18,
    height: 18,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#9ca3af',
    marginRight: 8,
  },
  checkboxChecked: {
    backgroundColor: '#1d4ed8',
    borderColor: '#1d4ed8',
  },
  checkboxLabel: {
    fontSize: 13,
    color: '#374151',
  },
  button: {
    backgroundColor: '#1d4ed8',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 16,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  errorBox: {
    backgroundColor: '#fee2e2',
    borderRadius: 12,
    padding: 8,
    marginBottom: 8,
  },
  errorText: {
    color: '#b91c1c',
    fontSize: 13,
  },
});
