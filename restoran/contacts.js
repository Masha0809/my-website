// contacts.js - только для страницы контактов
const ContactsApp = {
    // Яндекс карта
    yandexMap: null,
    
    // Инициализация приложения контактов
    init() {
        this.initYandexMap();
    },
    
    // Инициализация Яндекс.Карт
    initYandexMap() {
        const mapElement = document.getElementById('map');
        if (!mapElement) {
            console.log('Элемент карты не найден');
            return;
        }

        console.log('Инициализация Яндекс.Карт...');

        // Ждем загрузки API Яндекс.Карт
        if (typeof ymaps !== 'undefined') {
            ymaps.ready(() => {
                this.createYandexMap();
            });
        } else {
            console.warn('Yandex Maps API не загружен');
            this.createFallbackMap();
        }
    },
    
    // Создание Яндекс.Карты
    createYandexMap() {
        try {
            console.log('Создание Яндекс.Карты...');
            
            // Координаты ресторана (Москва, Тверская ул.)
            const restaurantCoords = [55.7610, 37.6080];
            
            // Создаем карту
            this.yandexMap = new ymaps.Map('map', {
                center: restaurantCoords,
                zoom: 16,
                controls: ['zoomControl', 'fullscreenControl', 'typeSelector']
            }, {
                searchControlProvider: 'yandex#search'
            });

            // Создаем простую метку ресторана
            const restaurantMarker = new ymaps.Placemark(restaurantCoords, {
                hintContent: 'Ресторан "Ваби-Саби"',
                balloonContentHeader: 'Ресторан "Ваби-Саби"',
                balloonContentBody: `
                    <strong>Адрес:</strong> г. Москва, ул. Тверская, д. 15<br>
                    <strong>Телефон:</strong> +7 (495) 123-45-67<br>
                    <strong>Время работы:</strong><br>
                    Пн-Чт: 10:00 - 23:00<br>
                    Пт-Сб: 10:00 - 00:00<br>
                    Вс: 11:00 - 22:00
                `,
                balloonContentFooter: 'Японская кухня с душой'
            });

            // Добавляем метку на карту
            this.yandexMap.geoObjects.add(restaurantMarker);

            // Открываем балун при загрузке
            restaurantMarker.balloon.open();

            console.log('Яндекс.Карта успешно инициализирована');

        } catch (error) {
            console.error('Ошибка при создании Яндекс.Карты:', error);
            this.createFallbackMap();
        }
    },
    
    // Запасной вариант карты
    createFallbackMap() {
        const mapElement = document.getElementById('map');
        if (!mapElement) return;

        mapElement.innerHTML = `
            <div style="width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;background:#f0f0f0;color:#333;">
                <h3 style="margin-bottom:1rem;">Ресторан "Ваби-Саби"</h3>
                <p><strong>Адрес:</strong> г. Москва, ул. Тверская, д. 15</p>
                <p><strong>Метро:</strong> Тверская, Пушкинская, Чеховская</p>
                <p style="margin-top:1rem;">Карта временно недоступна</p>
            </div>
        `;
    }
};

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    ContactsApp.init();
});