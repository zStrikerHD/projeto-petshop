import { useState } from 'react';
import type { Package, PackageVariant, TimeSlot, BookingFormData, BookingStep } from '../types';
import { getAvailableSlots, createBooking, isDateAvailable, formatDate, formatDateISO, formatPrice } from '../utils/api';

interface BookingModalProps {
  selectedPackage: Package;
  onClose: () => void;
}

const WEEKDAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

function maskPhone(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 2) return digits.length ? `(${digits}` : '';
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

export default function BookingModal({ selectedPackage, onClose }: BookingModalProps) {
  const today = new Date();
  const hasVariants = !!(selectedPackage.variants && selectedPackage.variants.length > 0);
  const steps: BookingStep[] = hasVariants
    ? ['variant', 'date', 'time', 'form', 'confirmation']
    : ['date', 'time', 'form', 'confirmation'];

  const [step, setStep] = useState<BookingStep>(steps[0]);
  const [selectedVariant, setSelectedVariant] = useState<PackageVariant | null>(null);
  const [currentMonth, setCurrentMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [formData, setFormData] = useState<BookingFormData>({
    ownerName: '', phone: '', email: '',
    petName: '', petBreed: '', observations: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof BookingFormData, string>>>({});

  const stepIndex = steps.indexOf(step);
  const effectivePrice = selectedVariant?.price ?? selectedPackage.price;

  const isCurrentMonth =
    currentMonth.getFullYear() === today.getFullYear() &&
    currentMonth.getMonth() === today.getMonth();
  const maxMonth = new Date(today.getFullYear(), today.getMonth() + 3, 1);
  const isMaxMonth =
    currentMonth.getFullYear() === maxMonth.getFullYear() &&
    currentMonth.getMonth() === maxMonth.getMonth();

  const handleVariantSelect = (variant: PackageVariant) => {
    setSelectedVariant(variant);
    setStep('date');
  };

  const handleDateSelect = (date: Date) => {
    if (!isDateAvailable(date)) return;
    setSelectedDate(date);
    setSelectedTime(null);
    setStep('time');
    getAvailableSlots(formatDateISO(date)).then(setSlots);
  };

  const handleTimeSelect = (time: string) => {
    setSelectedTime(time);
    setStep('form');
  };

  const handleFormChange = (field: keyof BookingFormData, value: string) => {
    const processed = field === 'phone' ? maskPhone(value) : value;
    setFormData(prev => ({ ...prev, [field]: processed }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: undefined }));
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof BookingFormData, string>> = {};

    if (formData.ownerName.trim().length < 2)
      newErrors.ownerName = 'Informe seu nome completo';

    const digits = formData.phone.replace(/\D/g, '');
    if (digits.length < 10 || digits.length > 11)
      newErrors.phone = 'Telefone inválido. Ex: (11) 99999-9999';

    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email))
      newErrors.email = 'E-mail inválido';

    if (formData.petName.trim().length < 2)
      newErrors.petName = 'Informe o nome do pet';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: { preventDefault(): void }) => {
    e.preventDefault();
    if (!selectedDate || !selectedTime) return;
    if (!validateForm()) return;

    createBooking({
      ...formData,
      packageId: selectedPackage.id,
      packageName: selectedPackage.name,
      variantLabel: selectedVariant?.label,
      date: formatDateISO(selectedDate),
      time: selectedTime,
      price: effectivePrice,
      duration: selectedPackage.duration,
    });
    setStep('confirmation');
  };

  const goBack = () => {
    const idx = steps.indexOf(step);
    if (idx > 0) setStep(steps[idx - 1]);
  };

  const getDaysInMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  const getFirstDayOfMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  const monthLabel = currentMonth.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });

  const renderCalendar = () => {
    const daysInMonth = getDaysInMonth(currentMonth);
    const firstDay = getFirstDayOfMonth(currentMonth);
    const todayMidnight = new Date();
    todayMidnight.setHours(0, 0, 0, 0);
    const days = [];

    for (let i = 0; i < firstDay; i++) {
      days.push(<div className="calendar-day empty" key={`e-${i}`} />);
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), d);
      const available = isDateAvailable(date);
      const isToday = date.getTime() === todayMidnight.getTime();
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

  const accentColor = selectedPackage.color ?? 'var(--primary)';

  const stepLabels: Record<BookingStep, string> = {
    variant: 'Porte / Tipo',
    date: 'Data',
    time: 'Horário',
    form: 'Seus Dados',
    confirmation: 'Confirmado!',
  };

  return (
    <div className="modal-overlay" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal">
        <div className="modal-header">
          <div>
            {step !== 'confirmation' && stepIndex > 0 && (
              <button onClick={goBack} className="modal-back-btn">
                ← Voltar
              </button>
            )}
            <h2>{stepLabels[step]}</h2>
          </div>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <div className="modal-body">
          {/* Progresso */}
          <div className="progress-steps">
            {steps.map((s, i) => (
              <div
                key={s}
                className={`step-dot ${i === stepIndex ? 'active' : ''} ${i < stepIndex ? 'done' : ''}`}
                style={i === stepIndex ? { background: accentColor } : {}}
              />
            ))}
          </div>

          {/* Resumo do serviço */}
          {step !== 'confirmation' && (
            <div className="selected-package" style={{ borderLeft: `4px solid ${accentColor}` }}>
              <div className="emoji">{selectedPackage.icon}</div>
              <div className="info">
                <h3>{selectedPackage.name}{selectedVariant ? ` — ${selectedVariant.label}` : ''}</h3>
                <p style={{ color: accentColor, fontWeight: 700 }}>{formatPrice(effectivePrice)}</p>
              </div>
            </div>
          )}

          {/* STEP: Variante (porte/tipo) */}
          {step === 'variant' && selectedPackage.variants && (
            <div>
              <p className="step-hint">Selecione o porte ou tipo do seu pet:</p>
              <div className="variant-grid">
                {selectedPackage.variants.map(v => (
                  <button
                    key={v.label}
                    className="variant-btn"
                    style={{ borderColor: accentColor }}
                    onClick={() => v.price > 0 ? handleVariantSelect(v) : undefined}
                    disabled={v.price === 0}
                  >
                    <span className="variant-label">{v.label}</span>
                    <span className="variant-price" style={{ color: accentColor }}>
                      {v.price === 0 ? 'Sob orçamento' : formatPrice(v.price)}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STEP: Data */}
          {step === 'date' && (
            <div className="calendar">
              <div className="calendar-nav">
                <button
                  onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))}
                  disabled={isCurrentMonth}
                >‹</button>
                <h3>{monthLabel}</h3>
                <button
                  onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))}
                  disabled={isMaxMonth}
                >›</button>
              </div>
              <div className="calendar-weekdays">
                {WEEKDAYS.map(d => <span key={d}>{d}</span>)}
              </div>
              <div className="calendar-days">
                {renderCalendar()}
              </div>
              <p className="step-hint" style={{ marginTop: 12 }}>🚫 Domingo: fechado &nbsp;|&nbsp; 🕐 Seg–Sex: 8h–18h &nbsp;|&nbsp; Sáb: 8h–14h</p>
            </div>
          )}

          {/* STEP: Horário */}
          {step === 'time' && (
            <>
              {selectedDate && (
                <p className="step-hint">📅 {formatDate(selectedDate)}</p>
              )}
              {slots.length === 0 ? (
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
                      style={selectedTime === slot.time ? { background: accentColor, borderColor: accentColor } : slot.available ? { borderColor: accentColor, color: accentColor } : {}}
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

          {/* STEP: Formulário */}
          {step === 'form' && (
            <form className="booking-form" onSubmit={handleSubmit} noValidate>
              <div className="form-row">
                <div className="form-group">
                  <label>Seu Nome *</label>
                  <input
                    type="text"
                    className={errors.ownerName ? 'error' : ''}
                    value={formData.ownerName}
                    onChange={e => handleFormChange('ownerName', e.target.value)}
                    placeholder="João Silva"
                  />
                  {errors.ownerName && <span className="error-msg">{errors.ownerName}</span>}
                </div>
                <div className="form-group">
                  <label>Telefone *</label>
                  <input
                    type="tel"
                    className={errors.phone ? 'error' : ''}
                    value={formData.phone}
                    onChange={e => handleFormChange('phone', e.target.value)}
                    placeholder="(11) 99999-9999"
                  />
                  {errors.phone && <span className="error-msg">{errors.phone}</span>}
                </div>
              </div>
              <div className="form-group">
                <label>E-mail</label>
                <input
                  type="email"
                  className={errors.email ? 'error' : ''}
                  value={formData.email}
                  onChange={e => handleFormChange('email', e.target.value)}
                  placeholder="joao@email.com"
                />
                {errors.email && <span className="error-msg">{errors.email}</span>}
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Nome do Pet *</label>
                  <input
                    type="text"
                    className={errors.petName ? 'error' : ''}
                    value={formData.petName}
                    onChange={e => handleFormChange('petName', e.target.value)}
                    placeholder="Rex"
                  />
                  {errors.petName && <span className="error-msg">{errors.petName}</span>}
                </div>
                <div className="form-group">
                  <label>Raça</label>
                  <input
                    type="text"
                    value={formData.petBreed}
                    onChange={e => handleFormChange('petBreed', e.target.value)}
                    placeholder="Golden Retriever"
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Observações</label>
                <textarea
                  value={formData.observations}
                  onChange={e => handleFormChange('observations', e.target.value)}
                  placeholder="Alguma informação importante sobre seu pet..."
                />
              </div>
              <button type="submit" className="btn btn-primary" style={{ width: '100%', background: accentColor }}>
                ✅ Confirmar Agendamento
              </button>
            </form>
          )}

          {/* STEP: Confirmação */}
          {step === 'confirmation' && selectedDate && selectedTime && (
            <div className="confirmation">
              <div className="confirmation-icon" style={{ background: `linear-gradient(135deg, ${accentColor}, #66BB6A)` }}>✓</div>
              <h3>Agendamento Realizado!</h3>
              <p>Seu pet será atendido com muito carinho 🐾</p>
              <div className="confirmation-details">
                <div className="detail-row">
                  <span className="detail-label">Serviço</span>
                  <span className="detail-value">{selectedPackage.name}</span>
                </div>
                {selectedVariant && (
                  <div className="detail-row">
                    <span className="detail-label">Porte / Tipo</span>
                    <span className="detail-value">{selectedVariant.label}</span>
                  </div>
                )}
                <div className="detail-row">
                  <span className="detail-label">Data</span>
                  <span className="detail-value">{formatDate(selectedDate)}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Horário</span>
                  <span className="detail-value">{selectedTime}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Pet</span>
                  <span className="detail-value">{formData.petName}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Tutor</span>
                  <span className="detail-value">{formData.ownerName}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Valor</span>
                  <span className="detail-value" style={{ color: accentColor, fontWeight: 800 }}>{formatPrice(effectivePrice)}</span>
                </div>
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
