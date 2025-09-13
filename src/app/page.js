"use client";
import { useState, useEffect } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import { apiFetch } from "@/lib/api";

export default function Home() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [eventDetails, setEventDetails] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setLoading(true);
        const eventsData = await apiFetch("events");
        setEvents(eventsData);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  const handleEventClick = async (event) => {
    setSelectedEvent(event);
    setModalOpen(true);
    setDetailsLoading(true);
    
    try {
      const details = await apiFetch(`events/${event.id}`);
      setEventDetails(details);
      console.log(details)
    } catch (err) {
      console.error("Etkinlik detayları yüklenirken hata:", err);
    } finally {
      setDetailsLoading(false);
    }
  };

  const closeModal = () => {
    setModalOpen(false);
    setSelectedEvent(null);
    setEventDetails(null);
  };

  return (
    <ProtectedRoute>
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-8">Ana Sayfa</h1>
        
        <section className="mb-8">
          <h2 className="text-2xl font-semibold text-gray-700 mb-6">Yaklaşan Etkinlikler</h2>
          
          {loading && (
            <div className="text-center py-8">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <p className="mt-2 text-gray-600">Etkinlikler yükleniyor...</p>
            </div>
          )}
          
          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
              <p>Hata: {error}</p>
            </div>
          )}
          
          {!loading && !error && events.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              <p>Henüz etkinlik bulunmuyor.</p>
            </div>
          )}
          
          {!loading && !error && events.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {events.map((event, index) => (
                <div 
                  key={event.id || index} 
                  className="bg-white rounded-lg shadow-md p-6 border border-gray-200 hover:shadow-lg transition-shadow cursor-pointer"
                  onClick={() => handleEventClick(event)}
                >
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="text-xl font-semibold text-gray-800 flex-1">
                      {event.title}
                    </h3>
                    {event.myStatus && (
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                        event.myStatus === 'Attending' ? 'bg-green-100 text-green-800' :
                        event.myStatus === 'NotAttending' ? 'bg-red-100 text-red-800' :
                        'bg-yellow-100 text-yellow-800'
                      }`}>
                        {event.myStatus === 'Attending' ? 'Katılıyorum' :
                         event.myStatus === 'NotAttending' ? 'Katılmıyorum' :
                         event.myStatus === 'Maybe' ? 'Belki' : event.myStatus}
                      </span>
                    )}
                  </div>
                  
                  {event.dateTime && (
                    <div className="flex items-center mb-3">
                      <span className="text-blue-600 mr-2">📅</span>
                      <span className="text-sm text-gray-700">
                        {new Date(event.dateTime).toLocaleDateString('tr-TR', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </span>
                    </div>
                  )}
                  
                  <div className="space-y-2 mb-4">
                    {event.address && (
                      <div className="flex items-start">
                        <span className="text-gray-500 mr-2 mt-0.5">📍</span>
                        <div className="text-sm text-gray-700">
                          <p className="font-medium">{event.address}</p>
                          {event.district && event.city && (
                            <p className="text-gray-500">{event.district}, {event.city}</p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                  
                  <div className="flex justify-between items-center text-sm text-gray-600 border-t pt-3">
                    <div className="flex items-center">
                      <span className="mr-2">👥</span>
                      <span>{event.registeredCount || 0}/{event.capacity || 0}</span>
                    </div>
                    
                    <div className="flex space-x-3 text-xs">
                      {event.attendingCount > 0 && (
                        <span className="text-green-600">✓ {event.attendingCount}</span>
                      )}
                      {event.notAttendingCount > 0 && (
                        <span className="text-red-600">✗ {event.notAttendingCount}</span>
                      )}
                      {event.maybeCount > 0 && (
                        <span className="text-yellow-600">? {event.maybeCount}</span>
                      )}
                    </div>
                  </div>
                  
                  {event.groupName && (
                    <div className="mt-3 pt-3 border-t border-gray-100">
                      <span className="text-xs text-gray-500">Grup: {event.groupName}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Event Details Modal */}
        {modalOpen && (
          <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
            <div className="fixed inset-0 bg-gray-950/50" onClick={closeModal}></div>
            <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto relative z-10">
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <h2 className="text-2xl font-bold text-gray-800">
                    {selectedEvent?.title}
                  </h2>
                  <button
                    onClick={closeModal}
                    className="text-gray-500 hover:text-gray-700 text-2xl font-bold cursor-pointer"
                  >
                    ×
                  </button>
                </div>

                {detailsLoading ? (
                  <div className="text-center py-8">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    <p className="mt-2 text-gray-600">Detaylar yükleniyor...</p>
                  </div>
                ) : eventDetails ? (
                  <div className="space-y-4">
                    {/* Description */}
                    {eventDetails.description && (
                      <div>
                        <h3 className="text-lg font-semibold text-gray-700 mb-2">Açıklama</h3>
                        <p className="text-gray-600 leading-relaxed">{eventDetails.description}</p>
                      </div>
                    )}

                    {/* Date & Time */}
                    {eventDetails.dateTime && (
                      <div>
                        <h3 className="text-lg font-semibold text-gray-700 mb-2">Tarih ve Saat</h3>
                        <p className="text-gray-600">
                          📅 {new Date(eventDetails.dateTime).toLocaleDateString('tr-TR', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                            weekday: 'long',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                      </div>
                    )}

                    {/* Location */}
                    {eventDetails.address && (
                      <div>
                        <h3 className="text-lg font-semibold text-gray-700 mb-2">Konum</h3>
                        <div className="text-gray-600">
                          <p className="font-medium">{eventDetails.address}</p>
                          {eventDetails.district && eventDetails.city && (
                            <p className="text-gray-500">{eventDetails.district}, {eventDetails.city}</p>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Capacity & Registration */}
                    <div>
                      <h3 className="text-lg font-semibold text-gray-700 mb-2">Kapasite ve Kayıt</h3>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="bg-gray-50 p-3 rounded">
                          <p className="text-sm text-gray-500">Kapasite</p>
                          <p className="text-lg font-semibold text-gray-800">{eventDetails.capacity || 0}</p>
                        </div>
                        <div className="bg-gray-50 p-3 rounded">
                          <p className="text-sm text-gray-500">Kayıtlı</p>
                          <p className="text-lg font-semibold text-gray-800">{eventDetails.registeredCount || 0}</p>
                        </div>
                      </div>
                    </div>

                    {/* Attendance Stats */}
                    <div>
                      <h3 className="text-lg font-semibold text-gray-700 mb-2">Katılım Durumu</h3>
                      <div className="grid grid-cols-3 gap-4">
                        <div className="bg-green-50 p-3 rounded text-center">
                          <p className="text-2xl font-bold text-green-600">✓</p>
                          <p className="text-sm text-green-600">Katılıyor</p>
                          <p className="text-lg font-semibold text-green-800">{eventDetails.attendingCount || 0}</p>
                        </div>
                        <div className="bg-red-50 p-3 rounded text-center">
                          <p className="text-2xl font-bold text-red-600">✗</p>
                          <p className="text-sm text-red-600">Katılmıyor</p>
                          <p className="text-lg font-semibold text-red-800">{eventDetails.notAttendingCount || 0}</p>
                        </div>
                        <div className="bg-yellow-50 p-3 rounded text-center">
                          <p className="text-2xl font-bold text-yellow-600">?</p>
                          <p className="text-sm text-yellow-600">Belki</p>
                          <p className="text-lg font-semibold text-yellow-800">{eventDetails.maybeCount || 0}</p>
                        </div>
                      </div>
                    </div>

                    {/* Group Info */}
                    {eventDetails.groupName && (
                      <div>
                        <h3 className="text-lg font-semibold text-gray-700 mb-2">Grup</h3>
                        <p className="text-gray-600">{eventDetails.groupName}</p>
                      </div>
                    )}

                    {/* Status */}
                    <div>
                      <h3 className="text-lg font-semibold text-gray-700 mb-2">Durum</h3>
                      <div className="flex space-x-4">
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                          eventDetails.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {eventDetails.isActive ? 'Aktif' : 'Pasif'}
                        </span>
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                          eventDetails.isCompleted ? 'bg-blue-100 text-blue-800' : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {eventDetails.isCompleted ? 'Tamamlandı' : 'Devam Ediyor'}
                        </span>
                      </div>
                    </div>

                    {/* Created Info */}
                    {eventDetails.createdAt && (
                      <div className="text-sm text-gray-500 border-t pt-4">
                        <p>Oluşturulma: {new Date(eventDetails.createdAt).toLocaleDateString('tr-TR')}</p>
                        {eventDetails.updatedAt && (
                          <p>Güncellenme: {new Date(eventDetails.updatedAt).toLocaleDateString('tr-TR')}</p>
                        )}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <p>Etkinlik detayları yüklenemedi.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </ProtectedRoute>
  );
}
