
// Cupones que coinciden EXACTAMENTE con tienda.js
const cuponesDisponibles = [
    {
        id: 'mcdonalds',
        codigo: '20OFF',
        marca: 'McDonalds',
        logo: 'M',
        logoClass: 'mcdonalds',
        valor: '20%',
        etiqueta: 'CUPON',
        tipo: 'porcentaje',
        valorDescuento: 20,
        descripcion: '20% OFF',
        titulo: '20% OFF',
        subtitulo: 'En todo el menú',
        detalles: 'Obtén un 20% de descuento en tu pedido. Válido para todos los productos. No se puede combinar con otras ofertas. Válido hasta fin de mes.'
    },
    {
        id: 'kfc',
        codigo: '2X1',
        marca: 'KFC',
        logo: 'KFC',
        logoClass: 'kfc',
        valor: '2X1',
        etiqueta: 'OFFER',
        tipo: 'especial',
        valorDescuento: 0,
        descripcion: '2x1 en productos seleccionados',
        titulo: '2X1',
        subtitulo: 'Buy one get one free',
        detalles: 'Compra un producto y llévate otro gratis. Aplica para productos de igual o menor valor. No válido en combos familiares.'
    },
    {
        id: 'starbucks1',
        codigo: 'ENVIOGRATIS',
        marca: 'Starbucks',
        logo: '★',
        logoClass: 'starbucks',
        valor: 'FREE',
        etiqueta: 'DELIVERY',
        tipo: 'envio',
        valorDescuento: 5000,
        descripcion: 'Envío gratis',
        titulo: 'Envío Gratis',
        subtitulo: 'Free delivery',
        detalles: 'Disfruta de envío gratuito en tu pedido. Válido para pedidos de cualquier monto. Entrega en 30-45 minutos.'
    },
    {
        id: 'dominos',
        codigo: '10K',
        marca: 'Dominos',
        logo: 'D',
        logoClass: 'dominos',
        valor: '$10K',
        etiqueta: 'OFF',
        tipo: 'fijo',
        valorDescuento: 10000,
        descripcion: '$10.000 OFF',
        titulo: '$10.000 OFF',
        subtitulo: 'Descuento fijo',
        detalles: 'Descuento fijo de $10.000 en tu pedido. Válido para pedidos superiores a $25.000. No se puede combinar con otras promociones.'
    }
];

let cuponSeleccionado = null;

// Inicializa la aplicacion
document.addEventListener('DOMContentLoaded', () => {
    cargarCupones();
    configurarEventListeners();
    verificarCuponActivo();
});

function cargarCupones() {
    const grid = document.getElementById('couponsGrid');
    if (!grid) return;
    
    grid.innerHTML = '';

    cuponesDisponibles.forEach(cupon => {
        const cuponElement = document.createElement('div');
        cuponElement.className = 'coupon-card';
        cuponElement.dataset.cuponId = cupon.id;
        
        // Verifica si esta activo
        const cuponActivo = localStorage.getItem('cuponActivo');
        let esActivo = false;
        if (cuponActivo) {
            try {
                const cuponActivoData = JSON.parse(cuponActivo);
                esActivo = cuponActivoData.codigo === cupon.codigo;
            } catch (e) {
                console.error('Error al verificar cupón activo:', e);
            }
        }
        
        cuponElement.innerHTML = `
            <div class="coupon-logo ${cupon.logoClass}">${cupon.logo}</div>
            <div class="coupon-value">${cupon.valor}</div>
            <div class="coupon-label">${cupon.etiqueta}</div>
            <div class="coupon-brand">${cupon.marca}</div>
            ${esActivo ? '<div class="active-badge">ACTIVO</div>' : ''}
        `;

        if (esActivo) {
            cuponElement.classList.add('active');
        }

        cuponElement.addEventListener('click', () => abrirDetalleCupon(cupon));
        grid.appendChild(cuponElement);
    });
}

function configurarEventListeners() {
    // Busqueda
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', filtrarCupones);
    }

    // Modal
    const modalOverlay = document.getElementById('modalOverlay');
    const modalClose = document.getElementById('modalClose');
    const btnCancelar = document.getElementById('btnCancelar');
    const btnGuardar = document.getElementById('btnGuardar');

    if (modalClose) modalClose.addEventListener('click', cerrarModal);
    if (btnCancelar) btnCancelar.addEventListener('click', cerrarModal);
    if (btnGuardar) btnGuardar.addEventListener('click', guardarYUsarCupon);
    
    if (modalOverlay) {
        modalOverlay.addEventListener('click', (e) => {
            if (e.target === modalOverlay) {
                cerrarModal();
            }
        });
    }

    const backBtn = document.querySelector('.back-btn');
    if (backBtn) {
        backBtn.addEventListener('click', () => {
            if (window.opener) {
                window.close();
            } else {
                window.history.back();
            }
        });
    }
}

function verificarCuponActivo() {
    try {
        const cuponActivo = localStorage.getItem('cuponActivo');
        if (cuponActivo) {
            const cupon = JSON.parse(cuponActivo);
            cuponSeleccionado = cupon;
            console.log('Cupón activo detectado:', cupon);
        }
    } catch (error) {
        console.error('Error al verificar cupón activo:', error);
        localStorage.removeItem('cuponActivo');
    }
}

function filtrarCupones() {
    const termino = document.getElementById('searchInput').value.toLowerCase();
    const cupones = document.querySelectorAll('.coupon-card');

    cupones.forEach(cupon => {
        const cuponId = cupon.dataset.cuponId;
        const datosCupon = cuponesDisponibles.find(c => c.id === cuponId);
        
        const coincide = 
            datosCupon.marca.toLowerCase().includes(termino) ||
            datosCupon.codigo.toLowerCase().includes(termino) ||
            datosCupon.titulo.toLowerCase().includes(termino) ||
            datosCupon.subtitulo.toLowerCase().includes(termino);

        cupon.style.display = coincide ? 'block' : 'none';
    });
}

function abrirDetalleCupon(cupon) {
    cuponSeleccionado = cupon;

    // Verifica si ya esta activo
    const cuponActivo = localStorage.getItem('cuponActivo');
    let yaActivo = false;
    if (cuponActivo) {
        try {
            const cuponActivoData = JSON.parse(cuponActivo);
            yaActivo = cuponActivoData.codigo === cupon.codigo;
        } catch (e) {
            console.error('Error al verificar cupón activo:', e);
        }
    }

    // Actualiza contenido del modal
    const modalLogo = document.getElementById('modalLogo');
    const modalTitle = document.getElementById('modalTitle');
    const modalSubtitle = document.getElementById('modalSubtitle');
    const modalValue = document.getElementById('modalValue');
    const modalLabel = document.getElementById('modalLabel');
    const modalDescription = document.getElementById('modalDescription');
    const modalCode = document.getElementById('modalCode');
    const btnGuardar = document.getElementById('btnGuardar');

    if (modalLogo) {
        modalLogo.className = `modal-logo ${cupon.logoClass}`;
        modalLogo.textContent = cupon.logo;
    }
    if (modalTitle) modalTitle.textContent = cupon.titulo;
    if (modalSubtitle) modalSubtitle.textContent = cupon.subtitulo;
    if (modalValue) modalValue.textContent = cupon.valor;
    if (modalLabel) modalLabel.textContent = cupon.etiqueta;
    if (modalDescription) modalDescription.textContent = cupon.detalles;
    if (modalCode) modalCode.textContent = cupon.codigo;

    // Configura boton segun el estado
    if (btnGuardar) {
        if (yaActivo) {
            btnGuardar.textContent = 'Ya está activo';
            btnGuardar.style.background = '#6c757d';
            btnGuardar.disabled = true;
        } else {
            btnGuardar.textContent = 'Usar Cupón';
            btnGuardar.style.background = '#007AFF';
            btnGuardar.disabled = false;
        }
    }

    // Muestra modal
    const modalOverlay = document.getElementById('modalOverlay');
    if (modalOverlay) {
        modalOverlay.style.display = 'flex';
    }
}

function cerrarModal() {
    const modalOverlay = document.getElementById('modalOverlay');
    if (modalOverlay) {
        modalOverlay.style.display = 'none';
    }
    cuponSeleccionado = null;
}

function guardarYUsarCupon() {
    if (!cuponSeleccionado) return;

    // Crea objeto compatible con tienda.js
    const cuponParaCarrito = {
        codigo: cuponSeleccionado.codigo,
        tipo: cuponSeleccionado.tipo,
        valor: cuponSeleccionado.valorDescuento,
        descripcion: cuponSeleccionado.descripcion
    };

    try {
        // Metodo 1: Comunicación directa con ventana padre 
        if (window.opener && typeof window.opener.aplicarCupon === 'function') {
            console.log('Aplicando cupón en ventana padre:', cuponSeleccionado.codigo);
            const resultado = window.opener.aplicarCupon(cuponSeleccionado.codigo);
            
            if (resultado) {
                mostrarMensajeExito();
                setTimeout(() => {
                    window.close();
                }, 1500);
                return;
            }
        }

        // Metodo 2: Usas postMessage para comunicación entre ventanas
        if (window.opener) {
            window.opener.postMessage({
                tipo: 'aplicarCupon',
                codigo: cuponSeleccionado.codigo,
                cupon: cuponParaCarrito
            }, '*');
            
            mostrarMensajeExito();
            setTimeout(() => {
                window.close();
            }, 1500);
            return;
        }

        // Metodo 3: Guarda en localStorage para persistencia
        localStorage.setItem('cuponActivo', JSON.stringify(cuponParaCarrito));
        
        // Actualiza lista de cupones guardados
        const cuponesGuardados = JSON.parse(localStorage.getItem('cuponesGuardados') || '[]');
        const cuponExiste = cuponesGuardados.find(c => c.codigo === cuponSeleccionado.codigo);
        
        if (!cuponExiste) {
            cuponesGuardados.push(cuponParaCarrito);
            localStorage.setItem('cuponesGuardados', JSON.stringify(cuponesGuardados));
        }

        console.log('Cupón guardado en localStorage:', cuponParaCarrito);
        mostrarMensajeExito();
        
        // Recarga cupones para mostrar el estado activo
        cargarCupones();
        
    } catch (error) {
        console.error('Error al aplicar cupón:', error);
        mostrarMensajeError('Error al aplicar el cupón');
    }
    
    cerrarModal();
}

function mostrarMensajeExito() {
    const mensaje = document.getElementById('successMessage');
    if (mensaje) {
        mensaje.style.display = 'block';
        mensaje.textContent = `✅ Cupón ${cuponSeleccionado.codigo} aplicado correctamente`;
        
        setTimeout(() => {
            mensaje.style.display = 'none';
        }, 3000);
    } else {
        // Crea mensaje temporal si no existe el elemento
        const notif = document.createElement('div');
        notif.textContent = `✅ Cupón ${cuponSeleccionado.codigo} aplicado correctamente`;
        notif.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #27ae60;
            color: white;
            padding: 12px 20px;
            border-radius: 6px;
            z-index: 10000;
            box-shadow: 0 4px 12px rgba(0,0,0,0.2);
        `;
        
        document.body.appendChild(notif);
        setTimeout(() => {
            if (notif.parentNode) {
                document.body.removeChild(notif);
            }
        }, 3000);
    }
}

function mostrarMensajeError(mensaje) {
    const errorDiv = document.createElement('div');
    errorDiv.textContent = mensaje;
    errorDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #dc3545;
        color: white;
        padding: 12px 20px;
        border-radius: 6px;
        z-index: 10000;
        box-shadow: 0 4px 12px rgba(0,0,0,0.2);
    `;
    
    document.body.appendChild(errorDiv);
    setTimeout(() => {
        if (errorDiv.parentNode) {
            document.body.removeChild(errorDiv);
        }
    }, 3000);
}

// FUNCIONES GLOBALES PARA INTEGRACIÓN
window.cuponesApp = {
    cuponesDisponibles: cuponesDisponibles,
    aplicarCupon: guardarYUsarCupon,
    obtenerCuponActivo: () => {
        try {
            const cuponActivo = localStorage.getItem('cuponActivo');
            return cuponActivo ? JSON.parse(cuponActivo) : null;
        } catch (error) {
            console.error('Error al obtener cupón activo:', error);
            return null;
        }
    }
};

// ESCUCHAR MENSAJES DE LA VENTANA PADRE
window.addEventListener('message', (event) => {
    if (event.data && event.data.tipo === 'actualizarEstadoCupones') {
        cargarCupones(); // Recarga cupones para mostrar estados actualizados
    }
});

// FUNCION DE UTILIDAD: Sincroniza con tienda 
function sincronizarConTienda() {
    if (window.opener) {
        // Notifica a la ventana padre que actualice el estado de cupones
        window.opener.postMessage({
            tipo: 'actualizarCarrito'
        }, '*');
    }
}