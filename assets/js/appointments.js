document.addEventListener('DOMContentLoaded', () => {
    
    // --- LOAD AVAILABLE SLOTS (Create Appointment) ---
    const slotsContainer = document.getElementById('slotsContainer');
    if (slotsContainer) {
        loadAvailableSlots();
        
        document.getElementById('bookingForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const selectedSlot = document.querySelector('.slot-card.selected');
            const msgEl = document.getElementById('bookingMessage');
            
            if (!selectedSlot) {
                msgEl.className = 'message error';
                msgEl.textContent = 'Lütfen bir randevu saati seçin.';
                return;
            }

            const slotId = selectedSlot.dataset.id;
            
            try {
                // Using exactly the POST /appointments route requested
                const data = await ApiClient.post('/appointments', { available_time_id: slotId });
                if (data.success) {
                    msgEl.className = 'message success';
                    msgEl.textContent = 'Randevu başarıyla oluşturuldu!';
                    setTimeout(() => {
                        window.location.href = 'appointments.html';
                    }, 1500);
                }
            } catch (error) {
                msgEl.className = 'message error';
                msgEl.textContent = error.message || 'Randevu oluşturulamadı veya seçilen saat zaten rezerve edilmiş.';
                // Reload slots in case it was booked
                loadAvailableSlots();
            }
        });
    }

    // --- LOAD APPOINTMENTS LIST ---
    const appointmentsList = document.getElementById('appointmentsList');
    if (appointmentsList) {
        loadAppointments();
    }
});

async function loadAvailableSlots() {
    const container = document.getElementById('slotsContainer');
    container.innerHTML = '<p>Randevu saatleri yükleniyor...</p>';
    try {
        // Using exactly the GET /available-slots route requested
        const data = await ApiClient.get('/available-slots');
        container.innerHTML = '';
        
        if (!data.data || data.data.length === 0) {
            container.innerHTML = '<p>Uygun randevu saati bulunamadı.</p>';
            return;
        }

        data.data.forEach(slot => {
            const el = document.createElement('div');
            el.className = 'slot-card';
            el.dataset.id = slot.id;
            
            const date = new Date(slot.date).toLocaleDateString();
            const time = slot.start_time.substring(0, 5);
            
            el.innerHTML = `
                <div style="font-weight: bold; margin-bottom: 0.5rem;">${date}</div>
                <div style="color: var(--primary); font-size: 1.25rem;">${time}</div>
                <div style="font-size: 0.85rem; color: var(--text-muted); margin-top: 0.5rem;">Dr. ${slot.provider_name}</div>
            `;
            
            el.addEventListener('click', () => {
                document.querySelectorAll('.slot-card').forEach(c => c.classList.remove('selected'));
                el.classList.add('selected');
            });
            
            container.appendChild(el);
        });
    } catch (error) {
        container.innerHTML = `<p style="color: red;">Randevu saatleri yüklenirken hata oluştu: ${error.message}</p>`;
    }
}

async function loadAppointments() {
    const container = document.getElementById('appointmentsList');
    container.innerHTML = '<p>Randevular yükleniyor...</p>';
    
    try {
        // Using exactly the GET /appointments route requested
        const data = await ApiClient.get('/appointments');
        container.innerHTML = '';
        
        if (!data.data || data.data.length === 0) {
            container.innerHTML = '<p>Kayıtlı randevunuz bulunmamaktadır.</p>';
            return;
        }

        data.data.forEach(app => {
            const el = document.createElement('div');
            el.className = 'appointment-item';
            
            const date = new Date(app.available_time.date).toLocaleDateString();
            const time = app.available_time.start_time.substring(0, 5);
            
            const statusTranslations = {
                'cancelled': 'İptal Edildi',
                'completed': 'Tamamlandı',
                'pending': 'Bekliyor',
                'confirmed': 'Onaylandı'
            };
            const trStatus = statusTranslations[app.status] || app.status;
            
            let actionBtn = '';
            if (app.status !== 'cancelled' && app.status !== 'completed') {
                actionBtn = `<button onclick="cancelAppointment(${app.id})" class="btn btn-danger" style="padding: 0.5rem 1rem; font-size: 0.875rem;">İptal Et</button>`;
            } else {
                actionBtn = `<span style="font-weight: bold; color: ${app.status === 'cancelled' ? 'var(--danger)' : 'var(--success)'}">${trStatus.toUpperCase()}</span>`;
            }

            el.innerHTML = `
                <div>
                    <div style="font-weight: bold;">${date} saat ${time}</div>
                    <div style="color: var(--text-muted); font-size: 0.875rem;">Dr. ${app.provider.user.name} - ${app.provider.specialization}</div>
                    <div style="font-size: 0.75rem; margin-top: 0.25rem; font-weight: bold;">Durum: ${trStatus}</div>
                </div>
                <div>
                    ${actionBtn}
                </div>
            `;
            
            container.appendChild(el);
        });
    } catch (error) {
        container.innerHTML = `<p style="color: red;">Randevular yüklenirken hata oluştu: ${error.message}</p>`;
    }
}

window.cancelAppointment = async function(id) {
    if (!confirm('Bu randevuyu iptal etmek istediğinizden emin misiniz?')) return;
    
    try {
        // Using exactly the DELETE /appointments/{id} route requested
        const data = await ApiClient.delete(`/appointments/${id}`);
        if (data.success) {
            alert('Randevu başarıyla iptal edildi.');
            loadAppointments(); // Reload list
        }
    } catch (error) {
        alert('Randevu iptal edilemedi: ' + error.message);
    }
}
