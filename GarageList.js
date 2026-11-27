import React, { useCallback, useMemo, useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';

import { FEATURED_CAR_IMAGE, getCarImageSource } from './carCatalog';

const featuredCarImage = getCarImageSource(FEATURED_CAR_IMAGE);
const emptyForm = {
  name: '',
  make: '',
  category: 'Superesportivo',
  year: '',
  power: '',
  description: '',
  linkUrl: '',
  videoUrl: ''
};

function CarImage({ uri, style }) {
  const imageSource = getCarImageSource(uri);
  if (imageSource) {
    return <Image source={imageSource} style={style} />;
  }

  return (
    <View style={[style, styles.imagePlaceholder]}>
      <Ionicons name="car-sport-outline" size={48} color="#7E858D" />
      <Text style={styles.placeholderText}>CARRO DA GARAGEM</Text>
    </View>
  );
}

export default function GarageList({
  database,
  user,
  navigation,
  route,
  onlyFavorites = false
}) {
  const [cars, setCars] = useState([]);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [formError, setFormError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingCar, setEditingCar] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const category = route.params?.category ?? null;

  const loadCars = useCallback(async () => {
    setError('');

    try {
      const statement = onlyFavorites
        ? 'SELECT * FROM cars WHERE owner_id = ? AND is_favorite = 1 ORDER BY created_at DESC, id DESC'
        : 'SELECT * FROM cars WHERE owner_id = ? ORDER BY created_at DESC, id DESC';
      const rows = await database.getAllAsync(statement, [user.id]);
      setCars(rows);
    } catch (loadError) {
      setError(
        loadError instanceof Error ? loadError.message : 'Não foi possível carregar os carros.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [database, onlyFavorites, user.id]);

  useFocusEffect(
    useCallback(() => {
      loadCars();
    }, [loadCars])
  );

  const visibleCars = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase();

    return cars.filter((car) => {
      const matchesCategory = !category || car.category === category;
      const matchesSearch =
        !normalizedSearch ||
        `${car.name} ${car.make} ${car.category}`.toLocaleLowerCase().includes(normalizedSearch);
      return matchesCategory && matchesSearch;
    });
  }, [cars, category, search]);

  function updateForm(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function openCreateForm() {
    setEditingCar(null);
    setForm(emptyForm);
    setFormError('');
    setModalVisible(true);
  }

  function openEditForm(car) {
    setEditingCar(car);
    setForm({
      name: car.name,
      make: car.make,
      category: car.category,
      year: String(car.year),
      power: String(car.power_hp),
      description: car.description,
      linkUrl: car.link_url || '',
      videoUrl: car.video_url || ''
    });
    setFormError('');
    setModalVisible(true);
  }

  async function saveCar() {
    const year = Number(form.year);
    const power = Number(form.power);

    if (!form.name.trim() || !form.make.trim() || !form.category.trim()) {
      setFormError('Preencha o modelo, a marca e a categoria.');
      return;
    }

    if (!Number.isInteger(year) || year < 1886 || year > 2100) {
      setFormError('Informe um ano válido entre 1886 e 2100.');
      return;
    }

    if (!Number.isInteger(power) || power < 1) {
      setFormError('Informe a potência em cavalos (cv).');
      return;
    }

    setFormError('');
    setIsSaving(true);

    try {
      const values = [
        form.name.trim(),
        form.make.trim(),
        form.category.trim(),
        year,
        power,
        form.description.trim(),
        form.linkUrl.trim(),
        form.videoUrl.trim()
      ];

      if (editingCar) {
        await database.runAsync(
          `UPDATE cars
           SET name = ?, make = ?, category = ?, year = ?, power_hp = ?, description = ?, link_url = ?, video_url = ?
           WHERE id = ? AND owner_id = ?`,
          [...values, editingCar.id, user.id]
        );
      } else {
        await database.runAsync(
          `INSERT INTO cars (name, make, category, year, power_hp, description, link_url, video_url, owner_id)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [...values, user.id]
        );
      }

      setModalVisible(false);
      setEditingCar(null);
      setForm(emptyForm);
      await loadCars();
    } catch (saveError) {
      setFormError(
        saveError instanceof Error ? saveError.message : 'Não foi possível salvar este carro.'
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function toggleFavorite(car) {
    try {
      await database.runAsync(
        `UPDATE cars
         SET is_favorite = CASE WHEN is_favorite = 1 THEN 0 ELSE 1 END
         WHERE id = ? AND owner_id = ?`,
        [car.id, user.id]
      );
      await loadCars();
    } catch (favoriteError) {
      setError(
        favoriteError instanceof Error
          ? favoriteError.message
          : 'Não foi possível atualizar os favoritos.'
      );
    }
  }

  async function deleteCar(id) {
    try {
      await database.runAsync('DELETE FROM cars WHERE id = ? AND owner_id = ?', [id, user.id]);
      await loadCars();
    } catch (deleteError) {
      setError(
        deleteError instanceof Error ? deleteError.message : 'Não foi possível excluir o carro.'
      );
    }
  }

  function confirmDelete(car) {
    Alert.alert('Excluir carro', `Deseja remover ${car.name} da sua garagem?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: () => deleteCar(car.id)
      }
    ]);
  }

  function renderCar({ item }) {
    return (
      <View style={styles.carCard}>
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => navigation.navigate('Detalhes', { car: item })}
          accessibilityRole="button"
          accessibilityLabel={`Ver detalhes de ${item.name}`}
        >
          <View style={styles.carImageWrap}>
            <CarImage uri={item.image_uri} style={styles.carImage} />
            <View style={styles.imageShade} />
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryBadgeText}>{item.category.toUpperCase()}</Text>
            </View>
          </View>

          <View style={styles.carInfo}>
            <View style={styles.nameAndFavorite}>
              <View style={styles.carNameWrap}>
                <Text style={styles.make}>{item.make.toUpperCase()}</Text>
                <Text style={styles.carName} numberOfLines={2}>{item.name}</Text>
              </View>
              <TouchableOpacity
                onPress={() => toggleFavorite(item)}
                style={styles.favoriteButton}
                accessibilityRole="button"
                accessibilityLabel={item.is_favorite ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
              >
                <Ionicons
                  name={item.is_favorite ? 'star' : 'star-outline'}
                  size={22}
                  color={item.is_favorite ? '#FF695A' : '#A6AAB0'}
                />
              </TouchableOpacity>
            </View>

            <View style={styles.specs}>
              <Text style={styles.specText}>{item.year}</Text>
              <Text style={styles.specDivider}>•</Text>
              <Text style={styles.specText}>{item.power_hp} cv</Text>
              <Text style={styles.specDivider}>•</Text>
              <Text style={styles.specText}>Ver ficha</Text>
            </View>
          </View>
        </TouchableOpacity>

        <View style={styles.cardActions}>
          <TouchableOpacity style={styles.editButton} onPress={() => openEditForm(item)}>
            <Text style={styles.editButtonText}>Editar</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.deleteButton} onPress={() => confirmDelete(item)}>
            <Text style={styles.deleteButtonText}>Excluir</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  function renderHeader() {
    return (
      <View style={styles.header}>
        <Text style={styles.eyebrow}>GARAGEM PARTICULAR • {user.name.toUpperCase()}</Text>
        <Text style={styles.heading}>
          {onlyFavorites ? 'Seus favoritos' : category || 'Máquinas de respeito'}
        </Text>
        <Text style={styles.intro}>
          {onlyFavorites
            ? 'Os carros que você marcou para rever.'
            : 'Guarde os detalhes dos carros que fazem seu coração acelerar.'}
        </Text>

        {!onlyFavorites ? (
          <View style={styles.heroCard}>
            <Image source={featuredCarImage} style={styles.heroImage} />
            <View style={styles.heroShade} />
            <View style={styles.heroCopy}>
              <Text style={styles.heroLabel}>DESTAQUE DA GARAGEM</Text>
              <Text style={styles.heroTitle}>Maserati MCXtrema</Text>
              <Text style={styles.heroMeta}>740 CV  •  DNA DE PISTA  •  #24</Text>
            </View>
          </View>
        ) : null}

        <View style={styles.toolbar}>
          <View style={styles.searchBox}>
            <Ionicons name="search-outline" size={20} color="#7E858D" />
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Buscar carro ou marca"
              placeholderTextColor="#7E858D"
              style={styles.searchInput}
              accessibilityLabel="Buscar carro ou marca"
              returnKeyType="search"
            />
          </View>
          {!onlyFavorites ? (
            <TouchableOpacity style={styles.addButton} onPress={openCreateForm}>
              <Ionicons name="add" size={26} color="#FFFFFF" />
            </TouchableOpacity>
          ) : null}
        </View>

        <Text style={styles.countText}>
          {visibleCars.length} {visibleCars.length === 1 ? 'CARRO' : 'CARROS'}
          {category ? ` • ${category.toUpperCase()}` : ''}
        </Text>
        {category ? (
          <TouchableOpacity onPress={() => navigation.setParams({ category: null })}>
            <Text style={styles.clearCategory}>Limpar filtro de categoria</Text>
          </TouchableOpacity>
        ) : null}
        {error ? <Text style={styles.errorText}>{error}</Text> : null}
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      {isLoading ? (
        <View style={styles.loading}>
          <ActivityIndicator size="large" color="#FF5948" />
          <Text style={styles.loadingText}>Carregando sua garagem...</Text>
        </View>
      ) : (
        <FlatList
          data={visibleCars}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderCar}
          ListHeaderComponent={renderHeader}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons
                name="flag-outline"
                size={40}
                color="#FF695A"
                style={styles.emptyIcon}
              />
              <Text style={styles.emptyTitle}>
                {onlyFavorites ? 'Ainda sem favoritos' : 'Sua garagem está esperando'}
              </Text>
              <Text style={styles.emptyText}>
                {onlyFavorites
                  ? 'Toque na estrela de um carro para guardá-lo aqui.'
                  : category
                    ? 'Não há carros nessa categoria. Adicione um carro ou veja todas as categorias.'
                    : 'Adicione seu primeiro carro e comece sua coleção.'}
              </Text>
              {!onlyFavorites ? (
                <TouchableOpacity style={styles.emptyButton} onPress={openCreateForm}>
                  <Text style={styles.emptyButtonText}>Adicionar um carro</Text>
                </TouchableOpacity>
              ) : null}
            </View>
          }
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        />
      )}

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalBackdrop}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={styles.modalCard}>
            <View style={styles.modalHandle} />
            <ScrollView
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              <Text style={styles.modalEyebrow}>{editingCar ? 'ATUALIZE A FICHA' : 'NOVA MÁQUINA'}</Text>
              <Text style={styles.modalTitle}>{editingCar ? 'Editar carro' : 'Adicionar carro'}</Text>

              <TextInput
                style={styles.formInput}
                placeholder="Modelo (ex.: MCXtrema)"
                placeholderTextColor="#7E858D"
                value={form.name}
                onChangeText={(value) => updateForm('name', value)}
                accessibilityLabel="Modelo do carro"
              />
              <TextInput
                style={styles.formInput}
                placeholder="Marca (ex.: Maserati)"
                placeholderTextColor="#7E858D"
                value={form.make}
                onChangeText={(value) => updateForm('make', value)}
                accessibilityLabel="Marca do carro"
              />
              <TextInput
                style={styles.formInput}
                placeholder="Categoria (ex.: Protótipo de pista)"
                placeholderTextColor="#7E858D"
                value={form.category}
                onChangeText={(value) => updateForm('category', value)}
                accessibilityLabel="Categoria do carro"
              />
              <View style={styles.formRow}>
                <TextInput
                  style={[styles.formInput, styles.halfInput]}
                  placeholder="Ano"
                  placeholderTextColor="#7E858D"
                  value={form.year}
                  onChangeText={(value) => updateForm('year', value)}
                  keyboardType="number-pad"
                  accessibilityLabel="Ano do carro"
                />
                <TextInput
                  style={[styles.formInput, styles.halfInput]}
                  placeholder="Potência (cv)"
                  placeholderTextColor="#7E858D"
                  value={form.power}
                  onChangeText={(value) => updateForm('power', value)}
                  keyboardType="number-pad"
                  accessibilityLabel="Potência em cavalos"
                />
              </View>
              <TextInput
                style={[styles.formInput, styles.descriptionInput]}
                placeholder="Descrição (opcional)"
                placeholderTextColor="#7E858D"
                value={form.description}
                onChangeText={(value) => updateForm('description', value)}
                multiline
                textAlignVertical="top"
                accessibilityLabel="Descrição do carro"
              />
              <TextInput
                style={styles.formInput}
                placeholder="Link da ficha ou fabricante"
                placeholderTextColor="#7E858D"
                value={form.linkUrl}
                onChangeText={(value) => updateForm('linkUrl', value)}
                autoCapitalize="none"
                keyboardType="url"
                accessibilityLabel="Link da ficha do carro"
              />
              <TextInput
                style={styles.formInput}
                placeholder="Link do vídeo"
                placeholderTextColor="#7E858D"
                value={form.videoUrl}
                onChangeText={(value) => updateForm('videoUrl', value)}
                autoCapitalize="none"
                keyboardType="url"
                accessibilityLabel="Link do vídeo do carro"
              />

              {formError ? <Text style={styles.errorText}>{formError}</Text> : null}

              <TouchableOpacity
                style={[styles.saveButton, isSaving && styles.savingButton]}
                onPress={saveCar}
                disabled={isSaving}
              >
                {isSaving ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.saveButtonText}>
                    {editingCar ? 'Salvar alterações' : 'Adicionar à garagem'}
                  </Text>
                )}
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setModalVisible(false)}
                disabled={isSaving}
              >
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#0B0D10'
  },
  listContent: {
    paddingBottom: 28
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8
  },
  eyebrow: {
    color: '#FF695A',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.4
  },
  heading: {
    color: '#F7F7F5',
    fontSize: 30,
    fontWeight: '900',
    lineHeight: 36,
    marginTop: 7
  },
  intro: {
    color: '#A6AAB0',
    fontSize: 14,
    lineHeight: 21,
    marginTop: 6
  },
  heroCard: {
    height: 190,
    borderRadius: 18,
    overflow: 'hidden',
    marginTop: 19,
    backgroundColor: '#22252A'
  },
  heroImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover'
  },
  heroShade: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(5, 6, 8, 0.30)'
  },
  heroCopy: {
    position: 'absolute',
    left: 16,
    right: 12,
    bottom: 16
  },
  heroLabel: {
    color: '#FF9A8F',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.5
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 23,
    fontWeight: '900',
    marginTop: 4
  },
  heroMeta: {
    color: '#E4E5E6',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
    marginTop: 5
  },
  toolbar: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 17
  },
  searchBox: {
    flex: 1,
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#171A1F',
    borderWidth: 1,
    borderColor: '#2D3239',
    borderRadius: 12,
    paddingHorizontal: 12
  },
  searchInput: {
    flex: 1,
    color: '#F7F7F5',
    fontSize: 14,
    paddingVertical: 10
  },
  addButton: {
    width: 48,
    minHeight: 48,
    borderRadius: 12,
    backgroundColor: '#E84235',
    alignItems: 'center',
    justifyContent: 'center'
  },
  countText: {
    color: '#818890',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.2,
    marginTop: 17,
    marginBottom: 4
  },
  clearCategory: {
    color: '#FF897E',
    fontSize: 12,
    fontWeight: '800',
    marginTop: 6
  },
  errorText: {
    color: '#FF8D82',
    fontSize: 13,
    lineHeight: 20,
    marginTop: 8
  },
  carCard: {
    marginHorizontal: 20,
    marginTop: 13,
    padding: 9,
    borderRadius: 17,
    backgroundColor: '#171A1F',
    borderWidth: 1,
    borderColor: '#2A2F36'
  },
  carImageWrap: {
    height: 182,
    overflow: 'hidden',
    borderRadius: 12,
    backgroundColor: '#24282E'
  },
  carImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover'
  },
  imageShade: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(4, 5, 6, 0.16)'
  },
  imagePlaceholder: {
    alignItems: 'center',
    justifyContent: 'center'
  },
  placeholderText: {
    color: '#858B93',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.5,
    marginTop: 5
  },
  categoryBadge: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: 'rgba(11, 13, 16, 0.82)',
    borderRadius: 7,
    paddingHorizontal: 9,
    paddingVertical: 6
  },
  categoryBadgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.8
  },
  carInfo: {
    paddingHorizontal: 5,
    paddingTop: 12
  },
  nameAndFavorite: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  carNameWrap: {
    flex: 1
  },
  make: {
    color: '#FF695A',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.5
  },
  carName: {
    color: '#F7F7F5',
    fontSize: 18,
    fontWeight: '900',
    marginTop: 3
  },
  favoriteButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#23272D'
  },
  specs: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 9,
    gap: 7
  },
  specText: {
    color: '#B1B6BC',
    fontSize: 11,
    fontWeight: '700'
  },
  specDivider: {
    color: '#555C64',
    fontSize: 11
  },
  cardActions: {
    flexDirection: 'row',
    gap: 9,
    marginTop: 12,
    paddingHorizontal: 5,
    paddingBottom: 3
  },
  editButton: {
    flex: 1,
    alignItems: 'center',
    borderRadius: 9,
    backgroundColor: '#252A30',
    paddingVertical: 10
  },
  editButtonText: {
    color: '#F3F4F4',
    fontSize: 12,
    fontWeight: '800'
  },
  deleteButton: {
    flex: 1,
    alignItems: 'center',
    borderRadius: 9,
    backgroundColor: '#301C1B',
    paddingVertical: 10
  },
  deleteButtonText: {
    color: '#FF897E',
    fontSize: 12,
    fontWeight: '800'
  },
  emptyState: {
    alignItems: 'center',
    paddingHorizontal: 34,
    paddingVertical: 34,
    marginHorizontal: 20,
    marginTop: 13,
    borderRadius: 16,
    backgroundColor: '#171A1F',
    borderWidth: 1,
    borderColor: '#2A2F36'
  },
  emptyIcon: {
    marginBottom: 12
  },
  emptyTitle: {
    color: '#F5F5F4',
    fontSize: 18,
    fontWeight: '900',
    textAlign: 'center'
  },
  emptyText: {
    color: '#A6AAB0',
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 8
  },
  emptyButton: {
    backgroundColor: '#E84235',
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 11,
    marginTop: 16
  },
  emptyButtonText: {
    color: '#FFFFFF',
    fontWeight: '800',
    fontSize: 12
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center'
  },
  loadingText: {
    color: '#A6AAB0',
    fontSize: 13,
    marginTop: 13
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.7)'
  },
  modalCard: {
    maxHeight: '92%',
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 24,
    backgroundColor: '#14171B',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24
  },
  modalHandle: {
    width: 42,
    height: 4,
    alignSelf: 'center',
    borderRadius: 4,
    backgroundColor: '#4B5159',
    marginBottom: 19
  },
  modalEyebrow: {
    color: '#FF695A',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.5
  },
  modalTitle: {
    color: '#F7F7F5',
    fontSize: 25,
    fontWeight: '900',
    marginTop: 5,
    marginBottom: 15
  },
  formInput: {
    minHeight: 49,
    color: '#F5F5F4',
    backgroundColor: '#1C2025',
    borderWidth: 1,
    borderColor: '#30353C',
    borderRadius: 11,
    paddingHorizontal: 13,
    paddingVertical: 11,
    fontSize: 14,
    marginBottom: 10
  },
  formRow: {
    flexDirection: 'row',
    gap: 10
  },
  halfInput: {
    flex: 1
  },
  descriptionInput: {
    minHeight: 88,
    paddingTop: 12
  },
  saveButton: {
    minHeight: 50,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 11,
    backgroundColor: '#E84235',
    marginTop: 4
  },
  savingButton: {
    opacity: 0.65
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '900'
  },
  cancelButton: {
    minHeight: 46,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4
  },
  cancelButtonText: {
    color: '#A6AAB0',
    fontSize: 13,
    fontWeight: '700'
  }
});
