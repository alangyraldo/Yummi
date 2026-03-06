gsap.registerPlugin(CustomEase);
CustomEase.create("hop", "0.9, 0, 0.1, 1");

document.addEventListener("DOMContentLoaded", () => {
    // Establecer posiciones iniciales
    gsap.set("#word-1 h1", {y: "100%"}); // "yummi" empieza fuera de vista (abajo)
    gsap.set("#word-2 h1", {y: "100%"}); // "Root" empieza fuera de vista (abajo)
    gsap.set(".divider", {scaleY: "0%"}); // Divisor empieza invisible
    
    const tl = gsap.timeline({
        delay: 0.3,
        defaults: {
            ease: "hop",
        },
    });

    const counts = document.querySelectorAll(".count");

    counts.forEach((count, index) => {
        const digits = count.querySelectorAll(".digit h1");

        // Animación de entrada - cada número aparece
        tl.to(digits, {
            y: "0%",
            duration: 0.8,
            stagger: 0.075
        },
        index * 1.2  // Más tiempo entre cada número
        );

        // Animación de salida - TODOS los números desaparecen (incluyendo el 99)
        tl.to(digits, {
            y: "-100%",
            duration: 0.8,
            stagger: 0.075
        },
        index * 1.2 + 0.8  // Desaparece después de aparecer
        );
    }); 

    // Esperar a que todos los números terminen antes de continuar
    const lastNumberTiming = (counts.length - 1) * 1.2 + 1.6; // Último número + duración completa

    tl.to(".spinner", {
        opacity: 0,
        duration: 0.2,
    }, lastNumberTiming);

    // PASO 1 y 2: Aparecen "yummi" y "Root" AL MISMO TIEMPO
    tl.to(["#word-1 h1", "#word-2 h1"], {
        y: "0%",
        duration: 0.6,
    }, lastNumberTiming + 0.1); // Tiempo reducido después de los números

    // PASO 3: Aparece la línea divisora más rápido
    tl.to(".divider", {
        scaleY: "100%",
        duration: 0.5,
    }, "+=0.2"); // Aparece más rápido después de las palabras

    // PASO 4: Desaparecen las palabras en direcciones opuestas
    tl.to("#word-1 h1", {
        y: "100%", // "yummi" desaparece hacia ABAJO
        duration: 0.5,
    }, "+=0.4"); // Tiempo reducido antes de desaparecer

    tl.to("#word-2 h1", {
        y: "-100%", // "Root" desaparece hacia ARRIBA
        duration: 0.5,
    }, "<"); // Al mismo tiempo que word-1

    tl.to(".divider", {
        opacity: 0,
        duration: 0.3,
    }, "<"); // La línea también desaparece al mismo tiempo

    // El resto de la animación continúa
    tl.to(".block", {
        clipPath: "polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)",
        duration: 1.5,
        stagger: 0.1,
        delay: 0.75,   
        onStart: () => gsap.to(".hero-img", {scale: 1, duration: 2, ease: "hop"}),
    });

    tl.to([".nav", ".line h1", ".line p"],
        {
            y: "0%",
            duration: 1.5,
            stagger: 0.2,
        },
        "<"
    );

    tl.to([".cta", ".cta-icon"], {
        scale: 1,
        duration: 1.5,
        stagger: 0.75,
        delay: 0.75
    }, "<");

    tl.to(".cta-label p",
        {
            y: "0%",
            duration: 1.5,
            delay: 0.5
        },
        "<"
    );
});