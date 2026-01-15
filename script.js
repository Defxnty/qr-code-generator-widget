const { useState, useEffect, useRef, useCallback, createElement: h } = React;

// Функция для обновления заполнения слайдера
function updateSliderFill(slider, value, min, max) {
    const percentage = ((value - min) / (max - min)) * 100;
    slider.style.background = `linear-gradient(90deg, #667eea 0%, #a855f7 ${percentage}%, #e5e7eb ${percentage}%)`;
}

function QRCodeGenerator() {
    const [url, setUrl] = useState('');
    const [size, setSize] = useState(200);
    const [qrColor, setQrColor] = useState('#000000');
    const [bgColor, setBgColor] = useState('#ffffff');
    const qrContainerRef = useRef(null);
    const qrInstanceRef = useRef(null);

    const hasUrl = url.trim().length > 0;
    const sliderRef = useRef(null);

    // Обновляем заполнение слайдера при изменении размера
    useEffect(() => {
        if (sliderRef.current) {
            updateSliderFill(sliderRef.current, size, 100, 400);
        }
    }, [size]);

    useEffect(() => {
        // Всегда очищаем контейнер
        if (qrContainerRef.current) {
            qrContainerRef.current.innerHTML = '';
        }
        qrInstanceRef.current = null;

        // Если нет URL - выходим
        if (!hasUrl) {
            return;
        }

        // Генерируем QR-код
        if (qrContainerRef.current) {
            try {
                qrInstanceRef.current = new QRCode(qrContainerRef.current, {
                    text: url.trim(),
                    width: size,
                    height: size,
                    colorDark: qrColor,
                    colorLight: bgColor,
                    correctLevel: QRCode.CorrectLevel.M
                });
            } catch (err) {
                console.error('QR Error:', err);
            }
        }
    }, [url, size, qrColor, bgColor, hasUrl]);

    const handleDownload = () => {
        if (qrContainerRef.current) {
            const canvas = qrContainerRef.current.querySelector('canvas');
            if (canvas) {
                const link = document.createElement('a');
                link.download = 'qrcode-' + Date.now() + '.png';
                link.href = canvas.toDataURL('image/png');
                link.click();
            }
        }
    };

    return h('div', { className: 'container' },
        h('div', { className: 'title' },
            h('h1', null, '🔲 QR Code Generator'),
            h('p', null, 'Создайте уникальный QR-код для вашей ссылки')
        ),

        h('div', { className: 'form-group' },
            h('label', null, 'Ссылка или текст'),
            h('div', { className: 'input-wrapper' },
                h('span', { className: 'icon' }, '🔗'),
                h('input', {
                    type: 'text',
                    className: 'url-input',
                    placeholder: 'https://example.com',
                    value: url,
                    onChange: function(e) { setUrl(e.target.value); }
                })
            )
        ),

        h('div', { className: 'form-group' },
            h('label', null, 'Размер QR-кода'),
            h('div', { className: 'size-slider-container' },
                h('input', {
                    type: 'range',
                    className: 'size-slider',
                    min: '100',
                    max: '400',
                    value: size,
                    ref: sliderRef,
                    onChange: function(e) { setSize(parseInt(e.target.value)); }
                }),
                h('span', { className: 'size-value' }, size + 'px')
            )
        ),

        h('div', { className: 'form-group' },
            h('label', null, 'Цветовая схема'),
            h('div', { className: 'color-section' },
                h('div', { className: 'color-picker-wrapper' },
                    h('input', {
                        type: 'color',
                        className: 'color-input',
                        value: qrColor,
                        onChange: function(e) { setQrColor(e.target.value); }
                    }),
                    h('div', { className: 'color-info' },
                        h('div', { className: 'label' }, 'QR-код'),
                        h('div', { className: 'value' }, qrColor)
                    )
                ),
                h('div', { className: 'color-picker-wrapper' },
                    h('input', {
                        type: 'color',
                        className: 'color-input',
                        value: bgColor,
                        onChange: function(e) { setBgColor(e.target.value); }
                    }),
                    h('div', { className: 'color-info' },
                        h('div', { className: 'label' }, 'Фон'),
                        h('div', { className: 'value' }, bgColor)
                    )
                )
            )
        ),

        h('div', { className: 'qr-preview' },
            h('div', { className: 'qr-container' },
                // Placeholder - показываем когда нет URL
                h('div', { 
                    className: 'qr-placeholder',
                    style: { display: hasUrl ? 'none' : 'flex' }
                },
                    h('span', { className: 'emoji' }, '📱'),
                    h('p', null, 'Введите ссылку для генерации')
                ),
                // QR контейнер - всегда в DOM, но скрыт когда нет URL
                h('div', { 
                    ref: qrContainerRef,
                    className: 'qr-code-wrapper',
                    style: { display: hasUrl ? 'flex' : 'none', justifyContent: 'center', alignItems: 'center' }
                })
            ),
            h('button', {
                className: 'download-btn',
                onClick: handleDownload,
                disabled: !hasUrl
            },
                h('span', null, '📥'),
                'Скачать PNG'
            )
        )
    );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(h(QRCodeGenerator));
