'use client';

import React, { useMemo, useState } from 'react';
import {
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Edit3, Plus, Save, Search, Trash2, X } from 'lucide-react-native';
import { usePermisos, useSstStore } from '@/stores/useSstStore';
import { CATALOGOS, catalogoMeta, itemsDeCatalogo } from '@/data/catalogos';
import { normalizar } from '@/utils/formato';
import { useHaptics } from '@/composables/useHaptics';
import {
  BotonResorteMatrix,
  EncabezadoMatrix,
  TarjetaHairlineMatrix,
} from '@/components/ui/ComponentesMatrixUi';
import type { CatalogoId, CatalogoItem } from '@/types/sst';

export default function CatalogosScreen() {
  const { ligero, medio, exito, advertencia } = useHaptics();
  const estado = useSstStore((s) => s.estado);
  const despachar = useSstStore((s) => s.despachar);
  const permisos = usePermisos();

  const [catalogoId, setCatalogoId] = useState<CatalogoId>('estandares');
  const [busqueda, setBusqueda] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [editandoItem, setEditandoItem] = useState<CatalogoItem | null>(null);
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');

  const meta = useMemo(() => catalogoMeta(catalogoId), [catalogoId]);
  const items = useMemo(
    () => itemsDeCatalogo(estado.catalogos, catalogoId),
    [estado.catalogos, catalogoId]
  );

  const itemsFiltrados = useMemo(() => {
    const txt = normalizar(busqueda);
    if (!txt) return items;
    return items.filter(
      (i) => normalizar(i.nombre).includes(txt) || normalizar(i.descripcion).includes(txt)
    );
  }, [items, busqueda]);

  const abrirCrear = () => {
    if (!permisos.editarCatalogos) {
      advertencia();
      Alert.alert('Solo lectura', 'Activa el rol Coordinador para editar catálogos maestros.');
      return;
    }
    setEditandoItem(null);
    setNombre('');
    setDescripcion('');
    setModalVisible(true);
    ligero();
  };

  const abrirEditar = (item: CatalogoItem) => {
    if (!permisos.editarCatalogos) {
      advertencia();
      Alert.alert('Solo lectura', 'Activa el rol Coordinador para editar catálogos maestros.');
      return;
    }
    setEditandoItem(item);
    setNombre(item.nombre);
    setDescripcion(item.descripcion);
    setModalVisible(true);
    ligero();
  };

  const guardar = () => {
    if (!nombre.trim()) {
      advertencia();
      Alert.alert('Campo requerido', 'El nombre es obligatorio.');
      return;
    }

    if (editandoItem) {
      despachar({
        tipo: 'editarCatalogo',
        id: editandoItem.id,
        nombre: nombre.trim(),
        descripcion: descripcion.trim(),
      });
    } else {
      despachar({
        tipo: 'crearCatalogo',
        item: {
          id: `cat-local-${Date.now()}`,
          catalogo: catalogoId,
          nombre: nombre.trim(),
          descripcion: descripcion.trim(),
          activo: true,
        },
      });
    }
    exito();
    setModalVisible(false);
  };

  const eliminar = (id: string) => {
    if (!permisos.editarCatalogos) return;
    despachar({ tipo: 'eliminarCatalogo', id });
    exito();
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <EncabezadoMatrix
          contexto="N-08 · CATÁLOGOS MAESTROS"
          titulo="Tablas Base SST"
          derecha={
            <BotonResorteMatrix
              texto="Nuevo"
              icono={<Plus size={14} color="#041008" />}
              compacto
              deshabilitado={!permisos.editarCatalogos}
              onPress={abrirCrear}
            />
          }
        />

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          {CATALOGOS.map((c) => (
            <TouchableOpacity
              key={c.id}
              style={[styles.chip, catalogoId === c.id && styles.chipActive]}
              onPress={() => {
                setCatalogoId(c.id);
                setBusqueda('');
                medio();
              }}
            >
              <Text style={[styles.chipText, catalogoId === c.id && styles.chipTextActive]}>
                {c.nombre}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={styles.searchBox}>
          <Search size={16} color="#88B59A" />
          <TextInput
            style={styles.searchInput}
            placeholder={`Buscar en ${meta.nombre}...`}
            placeholderTextColor="#6B8E7A"
            value={busqueda}
            onChangeText={setBusqueda}
          />
        </View>

        <View style={{ gap: 9 }}>
          {itemsFiltrados.map((item) => (
            <TarjetaHairlineMatrix key={item.id}>
              <View style={styles.itemFila}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.itemNombre}>{item.nombre}</Text>
                  <Text style={styles.itemDesc}>{item.descripcion || 'Sin descripción'}</Text>
                </View>

                {permisos.editarCatalogos && (
                  <View style={styles.itemActions}>
                    <TouchableOpacity style={styles.iconBtn} onPress={() => abrirEditar(item)}>
                      <Edit3 size={15} color="#2DD4BF" />
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.iconBtn} onPress={() => eliminar(item.id)}>
                      <Trash2 size={15} color="#EF4444" />
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            </TarjetaHairlineMatrix>
          ))}
        </View>
      </ScrollView>

      <Modal
        visible={modalVisible}
        animationType="fade"
        transparent
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editandoItem ? 'Editar registro' : 'Nuevo registro'}
              </Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <X size={19} color="#88B59A" />
              </TouchableOpacity>
            </View>

            <Text style={styles.inputLabel}>Nombre *</Text>
            <TextInput
              style={styles.modalInput}
              value={nombre}
              onChangeText={setNombre}
              placeholder="Nombre del ítem"
              placeholderTextColor="#6B8E7A"
            />

            <Text style={styles.inputLabel}>Descripción</Text>
            <TextInput
              style={[styles.modalInput, { minHeight: 70, textAlignVertical: 'top' }]}
              value={descripcion}
              onChangeText={setDescripcion}
              placeholder="Descripción técnica"
              placeholderTextColor="#6B8E7A"
              multiline
            />

            <BotonResorteMatrix
              texto="Guardar registro"
              icono={<Save size={15} color="#041008" />}
              onPress={guardar}
            />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#050B07' },
  scrollContent: { padding: 16, paddingBottom: 34, gap: 14 },
  chip: {
    backgroundColor: '#09160F',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: 'rgba(34, 197, 94, 0.22)',
  },
  chipActive: { backgroundColor: 'rgba(163, 230, 53, 0.16)', borderColor: '#A3E635' },
  chipText: { color: '#88B59A', fontSize: 12, fontWeight: '700' },
  chipTextActive: { color: '#ECFCCB', fontWeight: '800' },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#09160F',
    borderWidth: 1,
    borderColor: 'rgba(34, 197, 94, 0.22)',
    borderRadius: 11,
    paddingHorizontal: 12,
  },
  searchInput: { flex: 1, height: 42, color: '#F2FFF7', fontSize: 13 },
  itemFila: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  itemNombre: { color: '#F2FFF7', fontSize: 13.5, fontWeight: '700' },
  itemDesc: { color: '#88B59A', fontSize: 11.5, marginTop: 2 },
  itemActions: { flexDirection: 'row', gap: 8 },
  iconBtn: {
    padding: 8,
    backgroundColor: '#050B07',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#1E3A2A',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(4, 10, 6, 0.86)',
    justifyContent: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#09160F',
    borderRadius: 18,
    padding: 18,
    borderWidth: 1,
    borderColor: 'rgba(163, 230, 53, 0.4)',
    gap: 10,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  modalTitle: { color: '#F2FFF7', fontSize: 16, fontWeight: '800' },
  inputLabel: { color: '#9EC5B0', fontSize: 11.5, fontWeight: '700' },
  modalInput: {
    backgroundColor: '#050B07',
    borderWidth: 1,
    borderColor: '#1E3A2A',
    borderRadius: 10,
    padding: 11,
    color: '#F2FFF7',
    fontSize: 13.5,
  },
});
