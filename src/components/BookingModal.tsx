import { useState, useEffect, useCallback } from 'react';
import type { Package, TimeSlot, BookingFormData, BookingStep } from '../types';
import { getAvailableSlots, createBooking, isDateAvailable, formatDate, formatDateISO, formatPrice } from '../utils/api';

interface BookingModalProps {
  selectedPackage: Package;
  onClose: () => void;
}

const WEEKDAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

export default function BookingModal({ selectedPackage, onClose }: BookingModalProps) {
  const [step, setStep] = useState<BookingStep>('date');
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState<BookingFormData>({
    ownerName: '', phone: '', email: '',
    petName: '', petBreed: '', petSize: 'medio', observations: '',
  });

  const steps: BookingStep[] = ['date', 'time', 'form', 'confirmation'];
  const stepIndex = steps.indexOf(step);

  const fetchSlots = useCallback(async (date: Date) => {
    setLoadingSlots(true);
    try {
      const dateStr = formatDateISO(date);
      const result = await getAvailableSlots(dateStr);
      setSlots(result);
    } finally {
      setLoadingSlots(false);
    }
  }, []);

  useEffect(() => {
    if (selectedDate) fetchSlots(selectedDate);
  }, [selectedDate, fetchSlots]);

  const handleDateSelect = (date: Date) => {
    if (!isDateAvailable(date)) return;
    setSelectedDate(date);
    setSelectedTime(null);
    setStep('time');
  };

  const handleTimeSelect = (time: string) => {
    setSelectedTime(time);
    setStep('form');
  };

  const handleFormChange = (field: keyof BookingFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDate || !selectedTime) return;
    setSubmitting(true);
    try {
      await createBooking({
        ...formData,
        packageId: selectedPackage.id,
        packageName: selectedPackage.name,
        date: formatDateISO(selectedDate),
        time: selectedTime,
        price: selectedPackage.price,
        duration: selectedPackage.duration,
      });
      setStep('confirmation');
    } finally {
      setSubmitting(false);
    }
  };

  const goBack = () => {
    const idx = steps.indexOf(step);
    if (idx > 0) setStep(steps[idx - 1]);
  };

  // Calendar helpers
  const getDaysInMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  const getFirstDayOfMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth(), 1).getDay();

  const monthLabel = currentMonth.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });

  const renderCalendar = () => {
    const daysInMonth = getDaysInMonth(currentMonth);
    const firstDay = getFirstDayOfMonth(currentMonth);
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const days = [];

    for (let i = 0; i < firstDay; i++) {
      days.push(<div className="calendar-day empty" key={`e-${i}`} />);
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), d);
      const available = isDateAvailable(date);
      const isToday = date.getTime() === today.getTime();
      const isSelected = selectedDate && date.getTime() === selectedDate.getTime();

      days.push(
        <button
          className={`calendar-day ${!available ? 'disabled' : ''} ${isToday ? 'today' : ''} ${isSelected ? 'selected' : ''}`}
          key={d}
          onClick={() => available && handleDateSelect(date)}
          disabled={!available}
        >
          {d}
        </button>
      );
    }
    return days;
  };

  return (
    <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal">
        <div className="modal-header">
          <div>
            {step !== 'confirmation' && step !== 'date' && (
              <button onClick={goBack} style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
                ← Voltar
              </button>
            )}
            <h2>
              {step === 'date' && 'Escolha a Data'}
              {step === 'time' && 'Escolha o Horário'}
              {step === 'form' && 'Seus Dados'}
              {step === 'confirmation' && 'Confirmado!'}
            </h2>
          </div>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <div className="modal-body">
          {/* Progress */}
          <div className="progress-steps">
            {steps.map((s, i) => (
              <div key={s} className={`step-dot ${i === stepIndex ? 'active' : ''} ${i < stepIndex ? 'done' : ''}`} />
            ))}
          </div>

          {/* Selected Package */}
          {step !== 'confirmation' && (
            <div className="selected-package">
              <div className="emoji">{selectedPackage.icon}</div>
              <div className="info">
                <h3>{selectedPackage.name}</h3>
                <p>{formatPrice(selectedPackage.price)} • {selectedPackage.duration} min</p>
              </div>
            </div>
          )}

          {/* Step: Date */}
          {step === 'date' && (
            <div className="calendar">
              <div className="calendar-nav">
                <button onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))}>‹</button>
                <h3>{monthLabel}</h3>
                <button onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))}>›</button>
              </div>
              <div className="calendar-weekdays">
                {WEEKDAYS.map(d => <span key={d}>{d}</span>)}
              </div>
              <div className="calendar-days">
                {renderCalendar()}
              </div>
            </div>
          )}

          {/* Step: Time */}
          {step === 'time' && (
            <>
              {selectedDate && (
                <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: 16 }}>
                  📅 {formatDate(selectedDate)}
                </p>
              )}
              {loadingSlots ? (
                <div className="time-slots-loading">
                  <div className="spinner" />
                  <p style={{ marginTop: 12 }}>Carregando horários...</p>
                </div>
              ) : slots.length === 0 ? (
                <div className="no-slots">
                  <span>😿</span>
                  <p>Nenhum horário disponível nesta data.</p>
                  <button className="btn btn-outline" onClick={() => setStep('date')} style={{ marginTop: 12 }}>
                    Escolher outra data
                  </button>
                </div>
              ) : (
                <div className="time-slots-grid">
                  {slots.map(slot => (
                    <button
                      key={slot.time}
                      className={`time-slot ${slot.available ? 'available' : 'unavailable'} ${selectedTime === slot.time ? 'selected' : ''}`}
                      onClick={() => slot.available && handleTimeSelect(slot.time)}
                      disabled={!slot.available}
                    >
                      {slot.time}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}

          {/* Step: Form */}
          {step === 'form' && (
            <form className="booking-form" onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <label>Seu Nome *</label>
                  <input type="text" required value={formData.ownerName} onChange={e => handleFormChange('ownerName', e.target.value)} placeholder="João Silva" />
                </div>
                <div className="form-group">
                  <label>Telefone *</label>
                  <input type="tel" required value={formData.phone} onChange={e => handleFormChange('phone', e.target.value)} placeholder="(11) 99999-9999" />
                </div>
              </div>
              <div className="form-group">
                <label>E-mail</label>
                <input type="email" value={formData.email} onChange={e => handleFormChange('email', e.target.value)} placeholder="joao@email.com" />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Nome do Pet *</label>
                  <input type="text" required value={formData.petName} onChange={e => handleFormChange('petName', e.target.value)} placeholder="Rex" />
                </div>
                <div className="form-group">
                  <label>Raça</label>
                  <input type="text" value={formData.petBreed} onChange={e => handleFormChange('petBreed', e.target.value)} placeholder="Golden Retriever" />
                </div>
              </div>
              <div className="form-group">
                <label>Porte do Pet *</label>
                <select value={formData.petSize} onChange={e => handleFormChange('petSize', e.target.value)}>
                  <option value="pequeno">Pequeno (até 10kg)</option>
                  <option value="medio">Médio (10-25kg)</option>
                  <option value="grande">Grande (acima de 25kg)</option>
                </select>
              </div>
              <div className="form-group">
                <label>Observações</label>
                <textarea value={formData.observations} onChange={e => handleFormChange('observations', e.target.value)} placeholder="Alguma informação importante sobre seu pet..." />
              </div>
              <button type="submit" className="btn btn-primary" disabled={submitting} style={{ width: '100%' }}>
                {submitting ? 'Agendando...' : '✅ Confirmar Agendamento'}
              </button>
            </form>
          )}

          {/* Step: Confirmation */}
          {step === 'confirmation' && selectedDate && selectedTime && (
            <div className="confirmation">
              <div className="confirmation-icon">✓</div>
              <h3>Agendamento Realizado!</h3>
              <p>Seu pet será atendido com muito carinho 🐾</p>
              <div className="confirmation-details">
                <div className="detail-row"><span className="detail-label">Pacote</span><span className="detail-value">{selectedPackage.name}</span></div>
                <div className="detail-row"><span className="detail-label">Data</span><span className="detail-value">{formatDate(selectedDate)}</span></div>
                <div className="detail-row"><span className="detail-label">Horário</span><span className="detail-value">{selectedTime}</span></div>
                <div className="detail-row"><span className="detail-label">Pet</span><span className="detail-value">{formData.petName}</span></div>
                <div className="detail-row"><span className="detail-label">Tutor</span><span className="detail-value">{formData.ownerName}</span></div>
                <div className="detail-row"><span className="detail-label">Valor</span><span className="detail-value">{formatPrice(selectedPackage.price)}</span></div>
              </div>
              <button className="btn btn-secondary" onClick={onClose} style={{ width: '100%' }}>
                🏠 Voltar ao Início
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
