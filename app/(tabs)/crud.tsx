import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

type DogBreed = {
  id: number;
  name: string;
  description: string;
};

export default function CrudScreen() {
  const [breeds, setBreeds] = useState<DogBreed[]>([]);
  const [loading, setLoading] = useState(true);

  const [modalVisible, setModalVisible] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [breedToDelete, setBreedToDelete] = useState<DogBreed | null>(null);

  useEffect(() => {
    getDogBreeds();
  }, []);

  const getDogBreeds = async () => {
    try {
      const response = await fetch("https://dog.ceo/api/breeds/list/all");
      const data = await response.json();

      const formattedBreeds: DogBreed[] = Object.entries(data.message)
        .slice(0, 15)
        .map(([breedName, subBreeds], index) => {
          const subBreedsArray = subBreeds as string[];

          return {
            id: index + 1,
            name: breedName,
            description:
              subBreedsArray.length > 0
                ? `Subrazas: ${subBreedsArray.join(", ")}`
                : "Sin subrazas registradas",
          };
        });

      setBreeds(formattedBreeds);
    } catch (error) {
      Alert.alert("Error", "No se pudo cargar la información de la API.");
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    setIsEditing(false);
    setSelectedId(null);
    setName("");
    setDescription("");
    setModalVisible(true);
  };

  const openEditModal = (breed: DogBreed) => {
    setIsEditing(true);
    setSelectedId(breed.id);
    setName(breed.name);
    setDescription(breed.description);
    setModalVisible(true);
  };

  const saveBreed = () => {
    if (!name.trim() || !description.trim()) {
      Alert.alert("Campos incompletos", "Escribe el nombre y la descripción.");
      return;
    }

    if (isEditing && selectedId !== null) {
      setBreeds((currentBreeds) =>
        currentBreeds.map((breed) =>
          breed.id === selectedId
            ? {
                ...breed,
                name: name.trim(),
                description: description.trim(),
              }
            : breed
        )
      );
    } else {
      const newBreed: DogBreed = {
        id: Date.now(),
        name: name.trim(),
        description: description.trim(),
      };

      setBreeds((currentBreeds) => [newBreed, ...currentBreeds]);
    }

    setModalVisible(false);
    setName("");
    setDescription("");
    setSelectedId(null);
    setIsEditing(false);
  };

    const deleteBreed = (breed: DogBreed) => {
    setBreedToDelete(breed);
    setDeleteModalVisible(true);
};

    const confirmDeleteBreed = () => {
    if (breedToDelete) {
        setBreeds((currentBreeds) =>
        currentBreeds.filter((breed) => breed.id !== breedToDelete.id)
    );
  }

    setDeleteModalVisible(false);
    setBreedToDelete(null);
};

    const cancelDeleteBreed = () => {
    setDeleteModalVisible(false);
    setBreedToDelete(null);
};

  const renderItem = ({ item }: { item: DogBreed }) => (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{item.name}</Text>
      <Text style={styles.cardBody}>{item.description}</Text>

      <View style={styles.actions}>
        <Pressable
          style={[styles.actionButton, styles.editButton]}
          onPress={() => openEditModal(item)}
        >
          <Text style={styles.actionText}>Editar</Text>
        </Pressable>

        <Pressable
          style={[styles.actionButton, styles.deleteButton]}
          onPress={() => deleteBreed(item)}
        >
          <Text style={styles.actionText}>Eliminar</Text>
        </Pressable>
      </View>
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator size="large" />
        <Text style={styles.loadingText}>Cargando razas desde la API...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>CRUD con API Pública</Text>
      <Text style={styles.subtitle}>API seleccionada: Dog Pics / Dog API</Text>

      <Pressable style={styles.createButton} onPress={openCreateModal}>
        <Text style={styles.createButtonText}>+ Crear nueva raza</Text>
      </Pressable>

      <FlatList
        data={breeds}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
      />

      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>
              {isEditing ? "Editar raza" : "Crear raza"}
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Nombre de la raza"
              value={name}
              onChangeText={setName}
            />

            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Descripción"
              value={description}
              onChangeText={setDescription}
              multiline
            />

            <View style={styles.modalActions}>
              <Pressable
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.modalButtonText}>Cancelar</Text>
              </Pressable>

              <Pressable
                style={[styles.modalButton, styles.saveButton]}
                onPress={saveBreed}
              >
                <Text style={styles.modalButtonText}>
                  {isEditing ? "Actualizar" : "Guardar"}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
      <Modal visible={deleteModalVisible} animationType="fade" transparent>
  <View style={styles.modalOverlay}>
    <View style={styles.modalContent}>
      <Text style={styles.modalTitle}>Confirmar eliminación</Text>

      <Text style={styles.cardBody}>
        ¿Seguro que quieres eliminar la raza{" "}
        <Text style={{ fontWeight: "700" }}>
          {breedToDelete?.name}
        </Text>
        ?
      </Text>

      <View style={styles.modalActions}>
        <Pressable
          style={[styles.modalButton, styles.cancelButton]}
          onPress={cancelDeleteBreed}
        >
          <Text style={styles.modalButtonText}>Cancelar</Text>
        </Pressable>

        <Pressable
          style={[styles.modalButton, styles.deleteButton]}
          onPress={confirmDeleteBreed}
        >
          <Text style={styles.modalButtonText}>Eliminar</Text>
        </Pressable>
      </View>
    </View>
  </View>
</Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f4f6f8",
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f4f6f8",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 15,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: "#1f2937",
  },
  subtitle: {
    fontSize: 14,
    color: "#6b7280",
    marginTop: 4,
    marginBottom: 16,
  },
  createButton: {
    backgroundColor: "#2563eb",
    padding: 14,
    borderRadius: 10,
    marginBottom: 12,
    alignItems: "center",
  },
  createButtonText: {
    color: "#ffffff",
    fontWeight: "700",
    fontSize: 16,
  },
  list: {
    paddingBottom: 24,
  },
  card: {
    backgroundColor: "#ffffff",
    padding: 14,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 6,
    textTransform: "capitalize",
  },
  cardBody: {
    fontSize: 14,
    color: "#4b5563",
    lineHeight: 20,
  },
  actions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 8,
    marginTop: 12,
  },
  actionButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  editButton: {
    backgroundColor: "#f59e0b",
  },
  deleteButton: {
    backgroundColor: "#dc2626",
  },
  actionText: {
    color: "#ffffff",
    fontWeight: "700",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  modalContent: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 16,
    color: "#111827",
  },
  input: {
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 10,
    padding: 12,
    fontSize: 15,
    marginBottom: 12,
    backgroundColor: "#ffffff",
  },
  textArea: {
    height: 100,
    textAlignVertical: "top",
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 10,
  },
  modalButton: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 8,
  },
  cancelButton: {
    backgroundColor: "#6b7280",
  },
  saveButton: {
    backgroundColor: "#16a34a",
  },
  modalButtonText: {
    color: "#ffffff",
    fontWeight: "700",
  },
});