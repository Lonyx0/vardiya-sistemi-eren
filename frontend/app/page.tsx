'use client'; 

import { useState, useEffect, FormEvent } from 'react';
import axios, { AxiosError } from 'axios'; 

// API'mizin temel URL'si (Rails Server - Port 3000)
const API_URL = 'http://localhost:3000/api/v1/shifts';

// ---- Tip Tanımlamaları ----
interface Shift {
  id: number;
  name: string;
  start_time: string;
  end_time: string;
  user_id: number;
}

interface ErrorResponse {
  error: string;
}
// ------------------------------

export default function Home() {
  const [shifts, setShifts] = useState<Shift[]>([]); 
  const [name, setName] = useState<string>('');
  const [startTime, setStartTime] = useState<string>('');
  const [endTime, setEndTime] = useState<string>('');
  const [userId, setUserId] = useState<string>('1');
  const [message, setMessage] = useState<string>('');
  const [isError, setIsError] = useState<boolean>(false);

  // Vardiyaları Backend'den Çekme Fonksiyonu
  const fetchShifts = async () => {
    try {
      const response = await axios.get<Shift[]>(API_URL);
      
      // KRİTİK DÜZELTME: Gelen verinin bir dizi olup olmadığını kontrol et (TypeError'ı önler)
      if (Array.isArray(response.data)) {
          setShifts(response.data);
          setMessage('');
      } else {
           // Backend'den dizi beklenirken başka bir tip gelirse (örn. null veya {})
           setShifts([]);
           setMessage('');
      }
    } catch (error) {
      console.error('Vardiyalar çekilirken hata oluştu:', error);
      setIsError(true);
      setMessage('Vardiyalar yüklenemedi. Backend bağlantısını veya CORS ayarını kontrol edin.');
    }
  };

  useEffect(() => {
    fetchShifts();
    const interval = setInterval(fetchShifts, 5000);
    return () => clearInterval(interval);
  }, []);

  // Yeni Vardiya Ekleme Fonksiyonu
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setMessage('');
    setIsError(false);

    try {
      const newShift = {
        name,
        start_time: startTime,
        end_time: endTime,
        user_id: Number(userId),
      };

      const response = await axios.post<Shift>(API_URL, { shift: newShift });
      
      if (response.status === 201) {
        setMessage(`Vardiya başarıyla eklendi: ${response.data.name}`);
        // Yeni vardiyayı listeye ekle ve formu temizle
        setShifts([...shifts, response.data]); 
        setName('');
        setStartTime('');
        setEndTime('');
      }

    } catch (error) {
      const axiosError = error as AxiosError<ErrorResponse>; 
      
      if (axiosError.response && axiosError.response.status === 409) {
        setIsError(true);
        setMessage(axiosError.response.data?.error || 'Vardiya çakışması tespit edildi!'); 
      } else if (axiosError.response && axiosError.response.data && axiosError.response.data.error) {
        setIsError(true);
        setMessage(`Hata: ${axiosError.response.data.error}`);
      } else {
        setIsError(true);
        setMessage('Vardiya eklenirken beklenmeyen bir hata oluştu.'); 
      }
      console.error('Vardiya eklenirken hata:', error);
    }
  };

  return (
    <div
      style={{
        padding: '20px',
        fontFamily: 'Arial, sans-serif',
        maxWidth: '960px',
        margin: '0 auto',
      }}
    >
      <h1>Vardiya Yönetim Sistemi</h1>
      
      {/* Mesaj Alanı (Cypress için data-cy etiketi eklendi) */}
      {message && (
        <div
          data-cy="message-box"
          style={{
            padding: '12px 16px',
            margin: '18px 0',
            borderRadius: '10px',
            backgroundColor: isError ? '#fee2e2' : '#eef2ff',
            color: isError ? '#991b1b' : '#312e81',
            border: `1px solid ${isError ? '#fecaca' : '#c7d2fe'}`,
            fontWeight: 500,
            boxShadow: '0 8px 16px rgba(15, 23, 42, 0.08)',
          }}
        >
          {message}
        </div>
      )}

      {/* Vardiya Ekleme Formu */}
      <div
        style={{
          marginBottom: '30px',
          border: '1px solid #e2e8f0',
          padding: '20px',
          borderRadius: '12px',
          backgroundColor: '#ffffff',
          boxShadow: '0 10px 30px rgba(15, 23, 42, 0.08)',
        }}
      >
  <h2 style={{ color: '#1e293b', marginBottom: '15px' }}>Yeni Vardiya Ekle</h2>
        <form onSubmit={handleSubmit}>
          {/* User ID (Cypress testi için ID eklendi) */}
          <div style={{ marginBottom: '10px' }}>
            <label>
              <span style={{ color: '#1e293b', fontWeight: 500 }}>Kullanıcı ID:</span>
              <input 
                type="number" 
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                required
                id="user-id" 
                style={{
                  marginLeft: '10px',
                  padding: '8px 10px',
                  border: '1px solid #cbd5f5',
                  borderRadius: '8px',
                  backgroundColor: '#f8fafc',
                  color: '#0f172a',
                }}
              />
            </label>
          </div>
          
          {/* Vardiya Adı (Cypress testi için ID eklendi) */}
          <div style={{ marginBottom: '10px' }}>
            <label>
              <span style={{ color: '#1e293b', fontWeight: 500 }}>Vardiya Adı:</span>
              <input 
                type="text" 
                value={name} 
                onChange={(e) => setName(e.target.value)} 
                required
                id="shift-name" 
                style={{
                  marginLeft: '10px',
                  padding: '8px 10px',
                  border: '1px solid #cbd5f5',
                  borderRadius: '8px',
                  backgroundColor: '#f8fafc',
                  color: '#0f172a',
                }}
              />
            </label>
          </div>

          {/* Başlangıç Saati (Cypress testi için ID eklendi) */}
          <div style={{ marginBottom: '10px' }}>
            <label>
              <span style={{ color: '#1e293b', fontWeight: 500 }}>Başlangıç Zamanı:</span>
              <input 
                type="datetime-local" 
                value={startTime} 
                onChange={(e) => setStartTime(e.target.value)} 
                required
                id="start-time" 
                style={{
                  marginLeft: '10px',
                  padding: '8px 10px',
                  border: '1px solid #cbd5f5',
                  borderRadius: '8px',
                  backgroundColor: '#f8fafc',
                  color: '#0f172a',
                }}
              />
            </label>
          </div>

          {/* Bitiş Saati (Cypress testi için ID eklendi) */}
          <div style={{ marginBottom: '20px' }}>
            <label>
              <span style={{ color: '#1e293b', fontWeight: 500 }}>Bitiş Zamanı:</span>
              <input 
                type="datetime-local" 
                value={endTime} 
                onChange={(e) => setEndTime(e.target.value)} 
                required
                id="end-time" 
                style={{
                  marginLeft: '10px',
                  padding: '8px 10px',
                  border: '1px solid #cbd5f5',
                  borderRadius: '8px',
                  backgroundColor: '#f8fafc',
                  color: '#0f172a',
                }}
              />
            </label>
          </div>

          <button
            type="submit"
            id="submit-shift"
            // Cypress testi için ID eklendi
            style={{
              padding: '10px 18px',
              backgroundColor: 'var(--accent)',
              color: '#ffffff',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: 600,
              boxShadow: '0 8px 16px rgba(99, 102, 241, 0.25)',
            }}
          >
            Vardiya Ekle
          </button>
        </form>
      </div>

      {/* Vardiya Listesi (Cypress testi için ID eklendi) */}
      <h2>Mevcut Vardiyalar</h2>
      {shifts.length === 0 ? (
        <p>Henüz eklenmiş vardiya bulunmamaktadır.</p>
      ) : (
        <table
          id="shift-table"
          style={{
            width: '100%',
            borderCollapse: 'collapse',
            backgroundColor: '#ffffff',
            borderRadius: '12px',
            overflow: 'hidden',
            boxShadow: '0 10px 30px rgba(15, 23, 42, 0.06)',
          }}
        >
          <thead>
            <tr style={{ backgroundColor: '#e0e7ff', color: '#1e1b4b' }}>
              <th style={{ border: '1px solid #e2e8f0', padding: '12px 10px', textAlign: 'left' }}>Adı</th>
              <th style={{ border: '1px solid #e2e8f0', padding: '12px 10px', textAlign: 'left' }}>Kullanıcı ID</th>
              <th style={{ border: '1px solid #e2e8f0', padding: '12px 10px', textAlign: 'left' }}>Başlangıç</th>
              <th style={{ border: '1px solid #e2e8f0', padding: '12px 10px', textAlign: 'left' }}>Bitiş</th>
            </tr>
          </thead>
          <tbody>
            {shifts.map((shift, index) => (
              <tr
                key={shift.id}
                data-shift-id={shift.id}
                style={{
                  borderBottom: '1px solid #e2e8f0',
                  backgroundColor: index % 2 === 0 ? '#ffffff' : '#f8fafc',
                  color: '#0f172a',
                }}
              >
                <td style={{ border: '1px solid #e2e8f0', padding: '12px 10px' }}>{shift.name}</td>
                <td style={{ border: '1px solid #e2e8f0', padding: '12px 10px' }}>{shift.user_id}</td>
                <td style={{ border: '1px solid #e2e8f0', padding: '12px 10px' }}>{new Date(shift.start_time).toLocaleString()}</td>
                <td style={{ border: '1px solid #e2e8f0', padding: '12px 10px' }}>{new Date(shift.end_time).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}