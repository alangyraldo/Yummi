document.addEventListener('DOMContentLoaded', () => {

  // ============================
  // API de recetas
  // ============================
  const API_MEALDB = "https://www.themealdb.com/api/json/v1/1/search.php?s=";
  const API_RANDOM = "https://www.themealdb.com/api/json/v1/1/random.php";
  
  let todasLasRecetas = [];

  // Cargar catálogo inicial al cargar la página
  async function cargarCatalogoInicial() {
    try {
      const recetasIniciales = [];
      
      // Obtener algunas recetas aleatorias para mostrar un catálogo inicial
      const promesas = [];
      for (let i = 0; i < 12; i++) {
        promesas.push(fetch(API_RANDOM));
      }
      
      const respuestas = await Promise.all(promesas);
      
      for (const res of respuestas) {
        const data = await res.json();
        if (data.meals && data.meals[0]) {
          recetasIniciales.push(data.meals[0]);
        }
      }
      
      todasLasRecetas = recetasIniciales;
      mostrarRecetas(recetasIniciales);
      
    } catch (err) {
      console.error("Error al cargar catálogo inicial:", err);
      
      // Fallback: buscar algunas recetas populares
      const terminosPopulares = ['chicken', 'pasta', 'beef', 'fish'];
      for (const termino of terminosPopulares) {
        await buscarRecetas(termino, false);
      }
    }
  }

  async function buscarRecetas(termino, mostrarResultados = true) {
    try {
      const res = await fetch(API_MEALDB + termino);
      const data = await res.json();
      
      if (data.meals) {
        if (mostrarResultados) {
          todasLasRecetas = data.meals;
          mostrarRecetas(data.meals);
        } else {
          // Agregar a la colección sin duplicados
          data.meals.forEach(meal => {
            if (!todasLasRecetas.find(r => r.idMeal === meal.idMeal)) {
              todasLasRecetas.push(meal);
            }
          });
        }
      } else if (mostrarResultados) {
        document.getElementById("recetas").innerHTML = "<p>No se encontraron resultados.</p>";
      }
    } catch (err) {
      console.error(err);
      if (mostrarResultados) {
        document.getElementById("recetas").innerHTML = "<p>Error al conectar con la API.</p>";
      }
    }
  }

  function mostrarRecetas(recetas) {
    const cont = document.getElementById("recetas");
    cont.innerHTML = "";
    
    if (!recetas || recetas.length === 0) {
      cont.innerHTML = "<p>No hay recetas para mostrar.</p>";
      return;
    }
    
    recetas.forEach((r, index) => {
      const div = document.createElement("div");
      div.classList.add("receta");
      
      // Generar precio aleatorio para simular tienda
      const precio = Math.floor(Math.random() * (25000 - 8000) + 8000);
      
      div.innerHTML = `
        <h3>${r.strMeal}</h3>
        <img src="${r.strMealThumb}" alt="${r.strMeal}" width="200" loading="lazy">
        <p><strong>Categoría:</strong> ${r.strCategory}</p>
        <p><strong>Origen:</strong> ${r.strArea}</p>
        <p class="font-bold precio">$${precio.toLocaleString()}</p>
        <div class="botones-receta">
          <button class="btn-detalle" onclick="verDetalle('${r.idMeal}')">Ver Detalle</button>
          <button class="btn-agregar" data-id="${r.idMeal}" data-nombre="${r.strMeal}" data-precio="${precio}">Agregar al Carrito</button>
        </div>
      `;
      
      cont.appendChild(div);
    });
    
    // Agregar event listeners a los botones de agregar
    document.querySelectorAll('.btn-agregar').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.target.dataset.id;
        const nombre = e.target.dataset.nombre;
        const precio = parseInt(e.target.dataset.precio);
        
        agregarAlCarrito(id, nombre, precio);
      });
    });
  }

  async function verDetalle(id) {
    try {
      const res = await fetch(`https://www.themealdb.com/api/json/v1/1/lookup.php?i=${id}`);
      const data = await res.json();
      const meal = data.meals[0];
      
      // Crear ventana modal más elegante
      const modalContent = `
        <div style="max-width: 500px; max-height: 80vh; overflow-y: auto;">
          <h2>${meal.strMeal}</h2>
          <img src="${meal.strMealThumb}" alt="${meal.strMeal}" style="width: 100%; max-width: 300px; border-radius: 8px;">
          <p><strong>Categoría:</strong> ${meal.strCategory}</p>
          <p><strong>Origen:</strong> ${meal.strArea}</p>
          <h3>Instrucciones:</h3>
          <p style="text-align: justify; line-height: 1.5;">${meal.strInstructions}</p>
        </div>
      `;
      
      // Crear modal personalizado
      mostrarModal(modalContent);
      
    } catch (err) {
      console.error(err);
      alert("No se pudo obtener el detalle.");
    }
  }

  function mostrarModal(content) {
    // Crear overlay del modal
    const overlay = document.createElement('div');
    overlay.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0,0,0,0.7);
      z-index: 10000;
      display: flex;
      justify-content: center;
      align-items: center;
      padding: 20px;
    `;
    
    const modal = document.createElement('div');
    modal.style.cssText = `
      background: white;
      border-radius: 12px;
      padding: 20px;
      position: relative;
      box-shadow: 0 10px 30px rgba(0,0,0,0.3);
    `;
    
    const closeBtn = document.createElement('button');
    closeBtn.innerHTML = '&times;';
    closeBtn.style.cssText = `
      position: absolute;
      top: 10px;
      right: 15px;
      background: none;
      border: none;
      font-size: 24px;
      cursor: pointer;
      color: #666;
    `;
    
    modal.innerHTML = content;
    modal.appendChild(closeBtn);
    overlay.appendChild(modal);
    document.body.appendChild(overlay);
    
    // Cerrar modal
    const cerrarModal = () => document.body.removeChild(overlay);
    closeBtn.addEventListener('click', cerrarModal);
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) cerrarModal();
    });
  }

  // Event listener para búsqueda
  const btnBuscar = document.getElementById('btnBuscar');
  const inputBusqueda = document.getElementById('busqueda');
  
  if (btnBuscar && inputBusqueda) {
    btnBuscar.addEventListener('click', () => {
      const termino = inputBusqueda.value.trim();
      if (termino) {
        buscarRecetas(termino);
      } else {
        mostrarRecetas(todasLasRecetas);
      }
    });
    
    // Búsqueda en tiempo real
    inputBusqueda.addEventListener('input', () => {
      const termino = inputBusqueda.value.trim().toLowerCase();
      if (termino.length === 0) {
        mostrarRecetas(todasLasRecetas);
      } else if (termino.length >= 2) {
        const recetasFiltradas = todasLasRecetas.filter(r => 
          r.strMeal.toLowerCase().includes(termino) ||
          r.strCategory.toLowerCase().includes(termino) ||
          r.strArea.toLowerCase().includes(termino)
        );
        mostrarRecetas(recetasFiltradas);
      }
    });
    
    // Búsqueda con Enter
    inputBusqueda.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        btnBuscar.click();
      }
    });
  }

  // ============================
  // Sidebar, carrito y cupones
  // ============================
  window.abrirFormulario = () => {
    document.getElementById("sidebar").style.width = "350px";
  };
  
  window.cerrarFormulario = () => {
    document.getElementById("sidebar").style.width = "0";
  };

  let carrito = [];
  let cuponSeleccionado = null;

  // ============================
  // CUPONES UNIFICADOS - ESTRUCTURA CONSISTENTE
  // ============================
  const cupones = [
    { codigo: '20OFF', tipo: 'porcentaje', valor: 20, descripcion: '20% OFF' },
    { codigo: '2X1', tipo: 'especial', valor: 0, descripcion: '2x1 en productos seleccionados' },
    { codigo: '10K', tipo: 'fijo', valor: 10000, descripcion: '$10.000 OFF' },
    { codigo: 'ENVIOGRATIS', tipo: 'envio', valor: 5000, descripcion: 'Envío gratis' }
  ];

  function agregarAlCarrito(id, nombre, precio) {
    const existente = carrito.find(p => p.id === id);
    if (existente) {
      existente.cantidad += 1;
    } else {
      carrito.push({ id, nombre, precio, cantidad: 1 });
    }
    
    actualizarCarrito();
    abrirFormulario();
    
    // Feedback visual
    mostrarNotificacion(` ${nombre} agregado al carrito`);
  }

  function mostrarNotificacion(mensaje) {
    const notif = document.createElement('div');
    notif.textContent = mensaje;
    notif.style.cssText = `
      position: fixed;
      bottom: 20px;
      left: 20px;
      background: #27ae60;
      color: white;
      padding: 12px 20px;
      border-radius: 6px;
      z-index: 9999;
      box-shadow: 0 4px 12px rgba(0,0,0,0.2);
      animation: slideIn 0.3s ease;
    `;
    
    document.body.appendChild(notif);
    setTimeout(() => {
      if (notif.parentNode) {
        notif.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => document.body.removeChild(notif), 300);
      }
    }, 2000);
  }

  // ============================
  // SISTEMA DE CUPONES CORREGIDO
  // ============================
  
  function verificarCuponActivo() {
    try {
      const cuponActivo = localStorage.getItem('cuponActivo');
      if (cuponActivo) {
        const cupon = JSON.parse(cuponActivo);
        cuponSeleccionado = cupon;
        mostrarIndicadorCuponActivo(cupon);
        actualizarCarrito();
      }
    } catch (error) {
      console.error('Error al verificar cupón activo:', error);
      localStorage.removeItem('cuponActivo'); // Limpiar datos corruptos
    }
  }

  function mostrarIndicadorCuponActivo(cupon) {
    const indicador = document.getElementById('cuponActivo');
    if (indicador) {
      indicador.textContent = `Cupón activo: ${cupon.descripcion}`;
      indicador.style.color = '#27ae60';
      indicador.style.display = 'block';
    }
  }

  // FUNCIÓN CORREGIDA: Aplicar cupón con validación mejorada
  function aplicarCupon(codigoCupon) {
    // Buscar en cupones locales primero
    const cupon = cupones.find(c => c.codigo.toLowerCase() === codigoCupon.toLowerCase());
    
    if (cupon) {
      cuponSeleccionado = cupon;
      localStorage.setItem('cuponActivo', JSON.stringify(cupon));
      mostrarNotificacion(`Cupón aplicado: ${cupon.descripcion}`);
      mostrarIndicadorCuponActivo(cupon);
      actualizarCarrito();
      return true;
    }
    
    // Si no se encuentra, verificar en localStorage (cupones del sistema externo)
    try {
      const cuponesGuardados = JSON.parse(localStorage.getItem('cuponesGuardados') || '[]');
      const cuponGuardado = cuponesGuardados.find(c => c.codigo.toLowerCase() === codigoCupon.toLowerCase());
      
      if (cuponGuardado) {
        cuponSeleccionado = cuponGuardado;
        localStorage.setItem('cuponActivo', JSON.stringify(cuponGuardado));
        mostrarNotificacion(`Cupón aplicado: ${cuponGuardado.descripcion}`);
        mostrarIndicadorCuponActivo(cuponGuardado);
        actualizarCarrito();
        return true;
      }
    } catch (error) {
      console.error('Error al buscar cupones guardados:', error);
    }
    
    mostrarNotificacion('❌ Cupón no válido');
    return false;
  }

  function actualizarCarrito() {
    const carritoDiv = document.getElementById('carrito');
    if (!carritoDiv) return;
    
    carritoDiv.innerHTML = '';
    let totalPedido = 0;

    if (carrito.length === 0) {
      carritoDiv.innerHTML = '<p style="text-align: center; color: #666; padding: 1rem;">Carrito vacío</p>';
      document.getElementById('total').value = "$0";
      return;
    }

    carrito.forEach(p => {
      const subtotal = p.precio * p.cantidad;
      totalPedido += subtotal;
      
      carritoDiv.innerHTML += `
        <div class="item-carrito mb-2 flex items-center justify-between border-b pb-2">
          <div style="flex: 1;">
            <div style="font-weight: bold; font-size: 0.9rem;">${p.nombre}</div>
            <div style="color: #666; font-size: 0.8rem;">$${p.precio.toLocaleString()} c/u</div>
          </div>
          <div style="display: flex; align-items: center; gap: 8px;">
            <button onclick="cambiarCantidad('${p.id}', ${p.cantidad - 1})" style="background: #e74c3c; color: white; border: none; width: 25px; height: 25px; border-radius: 4px; cursor: pointer;">-</button>
            <span style="min-width: 20px; text-align: center;">${p.cantidad}</span>
            <button onclick="cambiarCantidad('${p.id}', ${p.cantidad + 1})" style="background: #27ae60; color: white; border: none; width: 25px; height: 25px; border-radius: 4px; cursor: pointer;">+</button>
          </div>
          <div style="min-width: 80px; text-align: right;">
            <div style="font-weight: bold;">$${subtotal.toLocaleString()}</div>
            <button onclick="eliminarDelCarrito('${p.id}')" style="background: none; border: none; color: #e74c3c; cursor: pointer; font-size: 0.8rem;">🗑️ Eliminar</button>
          </div>
        </div>
      `;
    });

    // Aplicar cupón si existe
    let totalConDescuento = totalPedido;
    let descuentoAplicado = 0;
    
    if (cuponSeleccionado) {
      if (cuponSeleccionado.tipo === 'porcentaje') {
        descuentoAplicado = totalPedido * (cuponSeleccionado.valor / 100);
        totalConDescuento = totalPedido - descuentoAplicado;
      } else if (cuponSeleccionado.tipo === 'fijo' || cuponSeleccionado.tipo === 'envio') {
        descuentoAplicado = cuponSeleccionado.valor;
        totalConDescuento = totalPedido - descuentoAplicado;
      } else if (cuponSeleccionado.tipo === 'especial' && cuponSeleccionado.codigo === '2X1') {
        // Aplicar 2x1: el producto más barato gratis por cada par
        let descuento2x1 = 0;
        carrito.forEach(p => {
          if (p.cantidad >= 2) {
            const paresCompletos = Math.floor(p.cantidad / 2);
            descuento2x1 += paresCompletos * p.precio;
          }
        });
        descuentoAplicado = descuento2x1;
        totalConDescuento = totalPedido - descuentoAplicado;
      }
      
      if (totalConDescuento < 0) totalConDescuento = 0;
    }

    // Mostrar resumen del total
    let resumenTotal = `
      <div style="border-top: 2px solid #ddd; padding-top: 10px; margin-top: 10px;">
        <div style="display: flex; justify-content: space-between; margin-bottom: 5px;">
          <span>Subtotal:</span>
          <span>$${totalPedido.toLocaleString()}</span>
        </div>
    `;
    
    if (descuentoAplicado > 0) {
      resumenTotal += `
        <div style="display: flex; justify-content: space-between; margin-bottom: 5px; color: #27ae60;">
          <span>Descuento (${cuponSeleccionado.descripcion}):</span>
          <span>-$${descuentoAplicado.toLocaleString()}</span>
        </div>
      `;
    }
    
    resumenTotal += `
        <div style="display: flex; justify-content: space-between; font-weight: bold; font-size: 1.1rem; border-top: 1px solid #ddd; padding-top: 5px;">
          <span>Total:</span>
          <span style="color: #e74c3c;">$${totalConDescuento.toLocaleString()}</span>
        </div>
      </div>
    `;
    
    carritoDiv.innerHTML += resumenTotal;
    document.getElementById('total').value = "$" + totalConDescuento.toLocaleString();
  }

  window.cambiarCantidad = function(id, nuevaCantidad) {
    if (nuevaCantidad <= 0) {
      eliminarDelCarrito(id);
      return;
    }
    
    const producto = carrito.find(p => p.id === id);
    if (producto) {
      producto.cantidad = parseInt(nuevaCantidad);
      actualizarCarrito();
    }
  };

  window.eliminarDelCarrito = function(id) {
    carrito = carrito.filter(p => p.id !== id);
    actualizarCarrito();
    mostrarNotificacion('Producto eliminado del carrito');
  };

  // ============================
  // FUNCIÓN MEJORADA: Agregar controles de cupón
  // ============================
  function configurarSidebarCupones() {
    const sidebarContent = document.querySelector('.sidebar-content');
    if (!sidebarContent) return;

    // 1. Agregar botón para ver cupones (al inicio)
    if (!document.getElementById('btnVerCupones')) {
      const cuponSection = document.createElement('div');
      cuponSection.classList.add('form-group');
      cuponSection.innerHTML = `
        <button id="btnVerCupones" style="
          width: 100%; 
          background: black; 
          color: white; 
          border: none; 
          padding: 12px; 
          border-radius: 8px; 
          cursor: pointer; 
          font-weight: 600;
          margin-bottom: 15px;
          margin-top: 40px;
          box-shadow: 0 2px 8px rgba(102, 126, 234, 0.3);
          transition: transform 0.2s;
        " onmouseover="this.style.transform='translateY(-1px)'" onmouseout="this.style.transform='translateY(0)'">
          🎫 Ver Cupones Disponibles
        </button>
      `;
      
      sidebarContent.insertBefore(cuponSection, sidebarContent.firstChild);
      
      // Event listener para abrir cupones
      document.getElementById('btnVerCupones').addEventListener('click', () => {
        window.open('cupones.html', '_blank', 'width=500,height=700');
      });
    }

    // 2. Agregar input para aplicar cupón manual
    if (!document.getElementById('inputCupon')) {
      const inputSection = document.createElement('div');
      inputSection.classList.add('form-group');
      inputSection.innerHTML = `
        <label for="inputCupon">¿Tienes un cupón?</label>
        <div style="display: flex; gap: 8px; margin-bottom: 10px;">
          <input type="text" id="inputCupon" placeholder="Código del cupón" style="flex: 1; padding: 8px; border: 1px solid #ddd; border-radius: 4px;">
          <button id="btnAplicarCupon" style="background: #f39c12; color: white; border: none; padding: 8px 12px; border-radius: 4px; cursor: pointer; font-weight: 600;">Aplicar</button>
        </div>
        <div id="cuponActivo" style="display: none; padding: 8px; background: #d4edda; color: #155724; border-radius: 4px; font-size: 0.9rem; margin-bottom: 10px;"></div>
        <button id="btnRemoverCupon" style="display: none; background: #dc3545; color: white; border: none; padding: 6px 12px; border-radius: 4px; cursor: pointer; font-size: 0.8rem; width: 100%;">Remover cupón</button>
      `;
      
      // Insertar antes del total
      const totalGroup = sidebarContent.querySelector('.form-group:last-of-type');
      if (totalGroup) {
        sidebarContent.insertBefore(inputSection, totalGroup);
      } else {
        sidebarContent.appendChild(inputSection);
      }
      
      // Event listeners para cupones
      document.getElementById('btnAplicarCupon').addEventListener('click', () => {
        const codigo = document.getElementById('inputCupon').value.trim();
        if (codigo) {
          if (aplicarCupon(codigo)) {
            document.getElementById('inputCupon').value = '';
          }
        }
      });
      
      document.getElementById('inputCupon').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
          document.getElementById('btnAplicarCupon').click();
        }
      });

      // Botón remover cupón
      document.getElementById('btnRemoverCupon').addEventListener('click', removerCupon);
    }
  }

  // NUEVA FUNCIÓN: Remover cupón activo
  function removerCupon() {
    cuponSeleccionado = null;
    localStorage.removeItem('cuponActivo');
    
    const indicador = document.getElementById('cuponActivo');
    const btnRemover = document.getElementById('btnRemoverCupon');
    
    if (indicador) {
      indicador.style.display = 'none';
      indicador.textContent = '';
    }
    
    if (btnRemover) {
      btnRemover.style.display = 'none';
    }
    
    actualizarCarrito();
    mostrarNotificacion('Cupón removido');
  }

  // FUNCIÓN ACTUALIZADA: Mostrar indicador de cupón con botón remover
  function mostrarIndicadorCuponActivo(cupon) {
    const indicador = document.getElementById('cuponActivo');
    const btnRemover = document.getElementById('btnRemoverCupon');
    
    if (indicador) {
      indicador.textContent = `Cupón activo: ${cupon.descripcion}`;
      indicador.style.display = 'block';
    }
    
    if (btnRemover) {
      btnRemover.style.display = 'block';
    }
  }

  // ============================
  // FUNCIÓN MEJORADA: Escuchar mensajes de la ventana de cupones
  // ============================
  window.addEventListener('message', (event) => {
    // Verificar origen por seguridad (opcional)
    if (event.data && event.data.tipo === 'aplicarCupon') {
      const codigo = event.data.codigo;
      console.log('Mensaje recibido para aplicar cupón:', codigo);
      aplicarCupon(codigo);
    }
  });

  // ============================
  // Función global para comunicación con cupones.js
  // ============================
  window.aplicarCupon = aplicarCupon;

  // ============================
  // Botón Hacer pedido MEJORADO
  // ============================
  const btnPedido = document.getElementById("btnPedido");
  if (btnPedido) {
    btnPedido.addEventListener("click", () => {
      const nombre = document.getElementById("cliente").value.trim();
      const direccion = document.getElementById("direccion").value.trim();

      if (!nombre || !direccion) {
        alert("Por favor completa tu nombre y dirección");
        return;
      }

      if (carrito.length === 0) {
        alert("No hay productos en el carrito");
        return;
      }

      // Calcular totales
      let subtotal = carrito.reduce((acc, p) => acc + p.precio * p.cantidad, 0);
      let descuento = 0;
      
      if (cuponSeleccionado) {
        if (cuponSeleccionado.tipo === 'porcentaje') {
          descuento = subtotal * (cuponSeleccionado.valor / 100);
        } else if (cuponSeleccionado.tipo === 'fijo' || cuponSeleccionado.tipo === 'envio') {
          descuento = cuponSeleccionado.valor;
        } else if (cuponSeleccionado.tipo === 'especial' && cuponSeleccionado.codigo === '2X1') {
          carrito.forEach(p => {
            if (p.cantidad >= 2) {
              const paresCompletos = Math.floor(p.cantidad / 2);
              descuento += paresCompletos * p.precio;
            }
          });
        }
      }
      
      const total = subtotal - descuento;

      const pedido = {
        id: Date.now(),
        cliente: nombre,
        direccion: direccion,
        productos: carrito.map(p => ({...p})),
        subtotal,
        descuento,
        total: Math.max(0, total),
        fecha: new Date().toISOString(),
        cupon: cuponSeleccionado ? cuponSeleccionado.codigo : null,
        estado: 'pendiente'
      };

      console.log("Pedido creado:", pedido);
      
      // Mostrar confirmación elegante
      const confirmacion = `
        <div style="text-align: center;">
          <h2 style="color: #27ae60;">¡Pedido Confirmado!</h2>
          <p><strong>Pedido #${pedido.id}</strong></p>
          <p><strong>Cliente:</strong> ${pedido.cliente}</p>
          <p><strong>Dirección:</strong> ${pedido.direccion}</p>
          <p><strong>Total de productos:</strong> ${carrito.length}</p>
          ${descuento > 0 ? `<p><strong>Descuento aplicado:</strong> $${descuento.toLocaleString()}</p>` : ''}
          <p style="font-size: 1.2rem; color: #e74c3c;"><strong>Total: $${pedido.total.toLocaleString()}</strong></p>
          <p style="color: #666; margin-top: 15px;">Tu pedido será procesado y entregado en 30-45 minutos</p>
        </div>
      `;
      
      mostrarModal(confirmacion);

      // Limpiar todo después de confirmar pedido
      limpiarDespuesPedido();
      
      setTimeout(() => {
        cerrarFormulario();
      }, 1000);
    });
  }

  // NUEVA FUNCIÓN: Limpiar datos después del pedido
  function limpiarDespuesPedido() {
    carrito = [];
    cuponSeleccionado = null;
    
    // Limpiar localStorage
    localStorage.removeItem('cuponActivo');
    
    // Limpiar formulario
    document.getElementById("cliente").value = "";
    document.getElementById("direccion").value = "";
    
    // Limpiar indicadores de cupón
    const indicador = document.getElementById('cuponActivo');
    const btnRemover = document.getElementById('btnRemoverCupon');
    const inputCupon = document.getElementById('inputCupon');
    
    if (indicador) {
      indicador.style.display = 'none';
      indicador.textContent = '';
    }
    
    if (btnRemover) {
      btnRemover.style.display = 'none';
    }
    
    if (inputCupon) {
      inputCupon.value = '';
    }
    
    actualizarCarrito();
  }

  // ============================
  // INICIALIZACIÓN COMPLETA Y CORREGIDA
  // ============================
  
  // Verificar si hay cupón activo al cargar
  verificarCuponActivo();
  
  // Configurar sidebar con controles de cupón
  setTimeout(() => {
    configurarSidebarCupones();
  }, 100);
  
  // Cargar catálogo inicial
  cargarCatalogoInicial();

});