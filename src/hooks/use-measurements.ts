import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface Measurement {
  id: string;
  student_id: string;
  date: string;
  weight: number | null;
  height: number | null;
  chest: number | null;
  waist: number | null;
  hip: number | null;
  arm_left: number | null;
  arm_right: number | null;
  thigh_left: number | null;
  thigh_right: number | null;
  calf_left: number | null;
  calf_right: number | null;
  body_fat: number | null;
  notes: string | null;
  photos: string[] | null;
  created_at: string;
}

export function useMeasurements(studentId: string) {
  const [measurements, setMeasurements] = useState<Measurement[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadMeasurements = async () => {
    try {
      setIsLoading(true);
      
      const { data, error } = await supabase
        .from('measurements')
        .select('*')
        .eq('student_id', studentId)
        .order('date', { ascending: false });

      if (error) throw error;
      setMeasurements(data || []);
    } catch (err) {
      console.error('Erro ao carregar medidas:', err);
      setError('Não foi possível carregar as medidas');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (studentId) {
      loadMeasurements();
    }
  }, [studentId]);

  const addMeasurement = async (data: Omit<Measurement, 'id' | 'created_at'>) => {
    try {
      const { data: newMeasurement, error } = await supabase
        .from('measurements')
        .insert([data])
        .select()
        .single();

      if (error) throw error;

      setMeasurements((current) => [newMeasurement, ...current]);
      toast.success('Medidas registradas com sucesso!');
      return newMeasurement;
    } catch (err) {
      console.error('Erro ao adicionar medidas:', err);
      toast.error('Não foi possível registrar as medidas');
      return null;
    }
  };

  const updateMeasurement = async (id: string, data: Partial<Measurement>) => {
    try {
      const { data: updatedMeasurement, error } = await supabase
        .from('measurements')
        .update(data)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      setMeasurements((current) =>
        current.map((m) =>
          m.id === id ? { ...m, ...updatedMeasurement } : m
        )
      );

      toast.success('Medidas atualizadas com sucesso!');
      return updatedMeasurement;
    } catch (err) {
      console.error('Erro ao atualizar medidas:', err);
      toast.error('Não foi possível atualizar as medidas');
      return null;
    }
  };

  const deleteMeasurement = async (id: string) => {
    try {
      const { error } = await supabase
        .from('measurements')
        .delete()
        .eq('id', id);

      if (error) throw error;

      setMeasurements((current) =>
        current.filter((m) => m.id !== id)
      );

      toast.success('Registro excluído com sucesso!');
      return true;
    } catch (err) {
      console.error('Erro ao excluir medidas:', err);
      toast.error('Não foi possível excluir o registro');
      return false;
    }
  };

  const uploadPhotos = async (files: File[]) => {
    try {
      const urls: string[] = [];

      for (const file of files) {
        const fileExt = file.name.split('.').pop();
        const fileName = `${studentId}/${Date.now()}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from('measurements-photos')
          .upload(fileName, file);

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from('measurements-photos')
          .getPublicUrl(fileName);

        urls.push(publicUrl);
      }

      return urls;
    } catch (err) {
      console.error('Erro ao fazer upload de fotos:', err);
      toast.error('Não foi possível enviar as fotos');
      return [];
    }
  };

  const calculateBMI = (weight: number, height: number) => {
    const heightInMeters = height / 100;
    return weight / (heightInMeters * heightInMeters);
  };

  const getProgress = (current: Measurement, previous: Measurement) => {
    return {
      weight: (current.weight || 0) - (previous.weight || 0),
      bodyFat: (current.body_fat || 0) - (previous.body_fat || 0),
      measurements: {
        chest: (current.chest || 0) - (previous.chest || 0),
        waist: (current.waist || 0) - (previous.waist || 0),
        hip: (current.hip || 0) - (previous.hip || 0),
        arms: {
          left: (current.arm_left || 0) - (previous.arm_left || 0),
          right: (current.arm_right || 0) - (previous.arm_right || 0),
        },
        thighs: {
          left: (current.thigh_left || 0) - (previous.thigh_left || 0),
          right: (current.thigh_right || 0) - (previous.thigh_right || 0),
        },
        calves: {
          left: (current.calf_left || 0) - (previous.calf_left || 0),
          right: (current.calf_right || 0) - (previous.calf_right || 0),
        },
      },
    };
  };

  return {
    measurements,
    isLoading,
    error,
    loadMeasurements,
    addMeasurement,
    updateMeasurement,
    deleteMeasurement,
    uploadPhotos,
    calculateBMI,
    getProgress,
  };
}
