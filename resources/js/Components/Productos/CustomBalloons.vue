<script setup>
import { usePage } from "@inertiajs/vue3";
import { computed, nextTick, onBeforeUnmount, ref, watch } from "vue";

const TAMANOS = ['9"', '12"'];

const COLORES = [
    { nombre: "Amarillo", hex: "#EFD719" },
    { nombre: "Naranja", hex: "#DB932D" },
    { nombre: "Rosa bebé", hex: "#CFAAC6" },
    { nombre: "Rojo", hex: "#E02F39" },
    { nombre: "Azul bebé", hex: "#C9D2DC" },
    { nombre: "Azul océano", hex: "#3171B1" },
    { nombre: "Verde", hex: "#009760" },
    { nombre: "Blanco", hex: "#EFF0EA" },
    { nombre: "Durazno", hex: "#FFB668" },
    { nombre: "Verde menta", hex: "#B7E8B7" },
    { nombre: "Lila", hex: "#9DA4CA" },
    { nombre: "Morado", hex: "#63579A" },
    { nombre: "Marfil", hex: "#EFEFB8" },
    { nombre: "Rosa brillante", hex: "#B172A5" },
    { nombre: "Verde lima", hex: "#9EC22C" },
    { nombre: "Botón de oro", hex: "#E0AE00" },
    { nombre: "Rosa caliente", hex: "#C9306E" },
    { nombre: "Turquesa", hex: "#007EAA" },
    { nombre: "Negro", hex: "#2B2B2B" },
    { nombre: "Coral", hex: "#F7959B" },
];

const ANSI = {
    á: 0xe1,
    é: 0xe9,
    í: 0xed,
    ó: 0xf3,
    ú: 0xfa,
    Á: 0xc1,
    É: 0xc9,
    Í: 0xcd,
    Ó: 0xd3,
    Ú: 0xda,
    ñ: 0xf1,
    Ñ: 0xd1,
    ü: 0xfc,
    Ü: 0xdc,
    "¿": 0xbf,
    "¡": 0xa1,
};

const page = usePage();
const abierto = ref(false);
const aviso = ref("");
const enlaceWhatsapp = ref("");
const errores = ref({ globos: "", nombre: "", telefono: "" });
const nombre = ref("");
const telefono = ref("");
const logo = ref("");
const lineas = ref([{ tamano: '9"', color: "", cantidad: "" }]);
const dialogo = ref(null);
let overflowPrevio = "";

const whatsapp = computed(
    () => page.props.brand?.whatsapp ?? "5212225083848",
);

const colorHex = (nombreColor) =>
    COLORES.find((color) => color.nombre === nombreColor)?.hex ?? "";

const limpiar = (valor) => String(valor ?? "").replace(/\s+/g, " ").trim();

const lineaVacia = () => ({ tamano: '9"', color: "", cantidad: "" });

const abrir = () => {
    aviso.value = "";
    enlaceWhatsapp.value = "";
    abierto.value = true;
};

const cerrar = () => {
    abierto.value = false;
};

const agregarLinea = () => {
    if (lineas.value.length >= 8) {
        return;
    }

    lineas.value.push(lineaVacia());
};

const quitarLinea = (indice) => {
    if (lineas.value.length === 1) {
        lineas.value[0] = lineaVacia();
        return;
    }

    lineas.value.splice(indice, 1);
};

const armarSolicitud = () => {
    errores.value = { globos: "", nombre: "", telefono: "" };
    const nombreLimpio = limpiar(nombre.value);
    const telefonoLimpio = limpiar(telefono.value);
    const logoLimpio = limpiar(logo.value);
    let valido = true;

    const preparadas = lineas.value.map((linea) => {
        const cantidadTexto = limpiar(linea.cantidad);
        const cantidad = /^\d+$/.test(cantidadTexto)
            ? Number(cantidadTexto)
            : 0;

        if (!TAMANOS.includes(linea.tamano) || !colorHex(linea.color) || cantidad < 1 || cantidad > 1000000) {
            return null;
        }

        return {
            tamano: linea.tamano,
            color: linea.color,
            cantidad,
            cantidadTexto: `${cantidad.toLocaleString("es-MX")} pzas`,
        };
    });

    if (preparadas.some((linea) => linea === null)) {
        errores.value.globos =
            "Elige tamaño, color y una cantidad mayor a cero en cada globo.";
        valido = false;
    }

    if (nombreLimpio.length < 2 || nombreLimpio.length > 80) {
        errores.value.nombre = "Escribe tu nombre.";
        valido = false;
    }

    const digitos = telefonoLimpio.replace(/\D/g, "");
    if (digitos.length < 10 || digitos.length > 15) {
        errores.value.telefono = "Escribe un teléfono de 10 dígitos.";
        valido = false;
    }

    if (!valido) {
        aviso.value = "";
        enlaceWhatsapp.value = "";
        return null;
    }

    const ahora = new Date();
    const folio = `GS-${ahora.getFullYear()}${String(ahora.getMonth() + 1).padStart(2, "0")}${String(ahora.getDate()).padStart(2, "0")}-${String(ahora.getHours()).padStart(2, "0")}${String(ahora.getMinutes()).padStart(2, "0")}`;

    return {
        nombre: nombreLimpio,
        telefono: telefonoLimpio,
        logo: logoLimpio.slice(0, 80),
        lineas: preparadas,
        folio,
        fecha: new Intl.DateTimeFormat("es-MX", {
            dateStyle: "long",
            timeStyle: "short",
        }).format(ahora),
    };
};

const mensajeWhatsapp = (datos) => {
    const globos = datos.lineas
        .map((linea) => `• ${linea.tamano} · ${linea.color} · ${linea.cantidadTexto}`)
        .join("\n");
    const impresion = datos.logo ? `\nImpresión: ${datos.logo}` : "";

    return [
        "Hola, quiero una cotización exprés de globos personalizados con logo.",
        "",
        `Folio: ${datos.folio}`,
        `Nombre: ${datos.nombre}`,
        `Teléfono: ${datos.telefono}${impresion}`,
        "",
        "Globos:",
        globos,
        "",
        "Quedo atento a disponibilidad y precio. Envíos a todo México.",
    ].join("\n");
};

const enviarWhatsapp = () => {
    const datos = armarSolicitud();
    if (!datos) {
        return;
    }

    const url = `https://wa.me/${whatsapp.value}?text=${encodeURIComponent(mensajeWhatsapp(datos))}`;
    enlaceWhatsapp.value = url;
    aviso.value =
        "Se preparó tu solicitud en WhatsApp. Si no se abrió la conversación, usa el enlace de abajo. También puedes descargar el archivo.";
    window.open(url, "_blank", "noopener,noreferrer");
};

const pdfString = (valor) => {
    let salida = "(";

    for (const caracter of String(valor)) {
        const code = Object.prototype.hasOwnProperty.call(ANSI, caracter)
            ? ANSI[caracter]
            : caracter.codePointAt(0);
        const byte = code > 255 ? 0x3f : code;

        if (byte === 0x5c || byte === 0x28 || byte === 0x29) {
            salida += `\\${String.fromCharCode(byte)}`;
        } else {
            salida += String.fromCharCode(byte);
        }
    }

    return `${salida})`;
};

const textoPdf = (ops, fuente, tam, x, y, valor, color = "0 0 0") => {
    ops.push(`${color} rg`);
    ops.push(
        `BT /${fuente} ${tam} Tf 1 0 0 1 ${x} ${y} Tm ${pdfString(valor)} Tj ET`,
    );
};

const construirPdf = (datos) => {
    const ops = [];
    textoPdf(ops, "F2", 16, 48, 790, "GLOBOS SENSACIONALES", "0.890 0.024 0.075");
    textoPdf(ops, "F1", 12, 48, 768, "Solicitud de cotización exprés");
    ops.push("0.890 0.024 0.075 rg");
    ops.push("48 750 499 2.5 re f");

    let y = 726;
    textoPdf(ops, "F1", 10, 48, y, `Fecha: ${datos.fecha}`, "0.25 0.25 0.25");
    y -= 16;
    textoPdf(ops, "F1", 10, 48, y, `Folio: ${datos.folio}`, "0.25 0.25 0.25");
    y -= 26;
    textoPdf(ops, "F2", 11, 48, y, "Datos de contacto");
    y -= 18;
    textoPdf(ops, "F1", 11, 48, y, `Nombre: ${datos.nombre}`);
    y -= 16;
    textoPdf(ops, "F1", 11, 48, y, `Teléfono: ${datos.telefono}`);

    if (datos.logo) {
        y -= 16;
        textoPdf(ops, "F1", 11, 48, y, `Impresión: ${datos.logo}`);
    }

    y -= 28;
    textoPdf(ops, "F2", 11, 48, y, "Globos personalizados");
    y -= 8;
    ops.push("0.95 0.95 0.95 rg");
    ops.push(`48 ${y - 16} 499 20 re f`);
    textoPdf(ops, "F2", 10, 56, y - 11, "Tamaño");
    textoPdf(ops, "F2", 10, 160, y - 11, "Color");
    textoPdf(ops, "F2", 10, 430, y - 11, "Cantidad");
    y -= 36;

    datos.lineas.forEach((linea) => {
        textoPdf(ops, "F1", 11, 56, y, linea.tamano);
        textoPdf(ops, "F1", 11, 160, y, linea.color);
        textoPdf(ops, "F1", 11, 430, y, linea.cantidadTexto);
        y -= 18;
    });

    y -= 16;
    [
        "Esta solicitud no incluye precios.",
        "Un representante de ventas confirmará disponibilidad, colores e impresión.",
        "Envíos a todo México.",
        "Globos Sensacionales",
    ].forEach((nota) => {
        textoPdf(ops, "F1", 9, 48, y, nota, "0.35 0.35 0.35");
        y -= 13;
    });

    return ops.join("\n");
};

const crearArchivoPdf = (stream) => {
    const objetos = [
        null,
        "<< /Type /Catalog /Pages 2 0 R >>",
        "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
        "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >>",
        `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
        "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
        "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>",
    ];

    let pdf = "%PDF-1.4\n";
    const offsets = [0];

    for (let i = 1; i < objetos.length; i += 1) {
        offsets[i] = pdf.length;
        pdf += `${i} 0 obj\n${objetos[i]}\nendobj\n`;
    }

    const inicioXref = pdf.length;
    pdf += `xref\n0 ${objetos.length}\n`;
    pdf += "0000000000 65535 f \n";

    for (let i = 1; i < objetos.length; i += 1) {
        pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
    }

    pdf += `trailer\n<< /Size ${objetos.length} /Root 1 0 R >>\nstartxref\n${inicioXref}\n%%EOF`;

    return pdf;
};

const descargarCotizacion = () => {
    const datos = armarSolicitud();
    if (!datos) {
        return;
    }

    const pdf = crearArchivoPdf(construirPdf(datos));
    const bytes = new Uint8Array(pdf.length);

    for (let i = 0; i < pdf.length; i += 1) {
        bytes[i] = pdf.charCodeAt(i) & 0xff;
    }

    const url = URL.createObjectURL(
        new Blob([bytes], { type: "application/pdf" }),
    );
    const enlace = document.createElement("a");
    enlace.href = url;
    enlace.download = `cotizacion-${datos.folio}.pdf`;
    document.body.appendChild(enlace);
    enlace.click();
    enlace.remove();
    URL.revokeObjectURL(url);
    aviso.value = "Tu cotización se descargó. También puedes enviarla por WhatsApp.";
};

const alPresionarTecla = (evento) => {
    if (evento.key === "Escape" && abierto.value) {
        cerrar();
    }
};

watch(abierto, (valor) => {
    if (valor) {
        overflowPrevio = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        window.addEventListener("keydown", alPresionarTecla);
        nextTick(() => dialogo.value?.querySelector("select, input")?.focus());
        return;
    }

    document.body.style.overflow = overflowPrevio;
    window.removeEventListener("keydown", alPresionarTecla);
});

onBeforeUnmount(() => {
    document.body.style.overflow = overflowPrevio;
    window.removeEventListener("keydown", alPresionarTecla);
});

const steps = [
    {
        number: "1",
        color: "bg-brand-red",
        title: "Elige tu tamaño",
        text: '9" o 12". El formato ideal para tu activación, evento o campaña.',
    },
    {
        number: "2",
        color: "bg-brand-orange",
        title: "Elige logo y color",
        text: 'El logo a imprimir y el color de tu globo de látex. Pueden ser colores combinados de 9" y 12".',
    },
    {
        number: "3",
        color: "bg-brand-purple",
        title: "Cotización exprés",
        text: "Escríbenos y te armamos una cotización rápida con un representante de ventas.",
    },
];
</script>

<template>
    <section
        class="relative overflow-hidden bg-white py-16 sm:py-20"
        aria-labelledby="personalizados-titulo"
    >
        <div
            class="pointer-events-none absolute -right-16 top-10 h-48 w-48 rounded-full bg-brand-cyan/20 blur-2xl"
            aria-hidden="true"
        />
        <div
            class="pointer-events-none absolute -left-10 bottom-10 h-40 w-40 rounded-full bg-brand-purple/15 blur-2xl"
            aria-hidden="true"
        />

        <div class="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div class="mx-auto max-w-3xl text-center">
                <p
                    class="text-xs font-bold uppercase tracking-[0.2em] text-brand-purple"
                >
                    Impresión con logo
                </p>
                <h2
                    id="personalizados-titulo"
                    class="mt-2 text-3xl font-extrabold text-gray-900 sm:text-4xl"
                >
                    Globos personalizados
                </h2>
                <div
                    class="mx-auto mt-4 w-full max-w-[400px] overflow-hidden rounded-3xl shadow-xl ring-4 ring-white/80"
                >
                    <img
                        src="/img/productos/globo-personalizado.webp"
                        alt="Impresión con logo en Globos Sensacionales"
                        class="aspect-square h-auto w-full object-cover object-center"
                        width="400"
                        height="400"
                        loading="eager"
                        decoding="async"
                    />
                </div>
                <p class="mt-4 text-lg font-semibold text-gray-800">
                    Te ayudamos a crecer: ponle tu logo a nuestros globos y
                    crezcamos juntos.
                </p>
                <p class="mt-3 text-base leading-relaxed text-gray-600">
                    Haz que tu evento, campaña o activación tenga una presencia
                    profesional y genera miles de impactos visuales en tus
                    clientes. Lleva tu promoción al siguiente nivel.
                </p>
            </div>

            <h3 class="mt-12 text-center text-xl font-extrabold text-gray-900">
                ¿Cómo puedes realizarlo?
            </h3>

            <ol class="mt-8 grid gap-5 lg:grid-cols-3">
                <li
                    v-for="step in steps"
                    :key="step.number"
                    class="relative rounded-3xl bg-gray-50 p-6 shadow-xs ring-1 ring-black/5"
                >
                    <span
                        :class="step.color"
                        class="inline-flex h-10 w-10 items-center justify-center rounded-full text-lg font-extrabold text-white"
                    >
                        {{ step.number }}
                    </span>
                    <h4 class="mt-4 text-xl font-extrabold text-gray-900">
                        {{ step.title }}
                    </h4>
                    <p class="mt-2 text-sm leading-relaxed text-gray-600">
                        {{ step.text }}
                    </p>
                </li>
            </ol>

            <div
                class="mt-10 rounded-3xl bg-brand-cyan/15 p-6 text-center sm:p-8"
            >
                <p class="text-base font-semibold text-gray-800 sm:text-lg">
                    Escríbenos para una cotización exprés
                </p>
                <button
                    type="button"
                    class="mt-5 inline-flex cursor-pointer items-center rounded-full bg-brand-red px-8 py-3.5 text-sm font-bold uppercase tracking-wide text-white shadow-lg transition hover:bg-brand-orange focus:outline-hidden focus-visible:ring-2 focus-visible:ring-brand-red focus-visible:ring-offset-2"
                    aria-haspopup="dialog"
                    aria-label="Abrir formulario de cotización exprés"
                    @click="abrir"
                >
                    Click aquí
                </button>
                <p class="mt-4 text-xs text-gray-600 sm:text-sm">
                    *Consulta disponibilidad de impresión y colores con un
                    representante de ventas.
                </p>
            </div>
        </div>
    </section>

    <Teleport to="body">
        <div
            v-if="abierto"
            class="fixed inset-0 z-[80] flex items-end justify-center px-4 py-4 sm:items-center"
            role="dialog"
            aria-modal="true"
            aria-labelledby="cotizacion-titulo"
        >
            <button
                type="button"
                class="absolute inset-0 bg-gray-900/60"
                aria-label="Cerrar cotización"
                @click="cerrar"
            />

            <div
                ref="dialogo"
                class="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white text-left text-gray-900 shadow-2xl"
            >
                <div class="h-1.5 bg-brand-red" />
                <button
                    type="button"
                    class="absolute right-3 top-4 rounded-full p-1 text-gray-400 hover:text-gray-700"
                    aria-label="Cerrar"
                    @click="cerrar"
                >
                    <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            stroke-width="2"
                            d="M6 18L18 6M6 6l12 12"
                        />
                    </svg>
                </button>

                <form class="px-5 pb-6 pt-5 sm:px-7" @submit.prevent="enviarWhatsapp">
                    <p class="text-xs font-bold uppercase tracking-[0.18em] text-brand-purple">
                        Cotización exprés
                    </p>
                    <h3 id="cotizacion-titulo" class="mt-1 pr-8 text-2xl font-extrabold">
                        Globos personalizados
                    </h3>
                    <p class="mt-2 text-sm leading-relaxed text-gray-600">
                        Indica tamaño, color y cantidad. Al final deja tu nombre y teléfono
                        para enviarlo por WhatsApp o descargar tu solicitud.
                    </p>

                    <fieldset class="mt-5">
                        <legend class="text-sm font-semibold text-gray-800">
                            Globos por tamaño y color
                        </legend>

                        <div class="mt-3 space-y-3">
                            <div
                                v-for="(linea, indice) in lineas"
                                :key="indice"
                                class="rounded-2xl bg-gray-50 p-3 ring-1 ring-black/5"
                            >
                                <div class="mb-2 flex items-center justify-between">
                                    <p class="text-xs font-bold uppercase tracking-wide text-gray-500">
                                        Globo {{ indice + 1 }}
                                    </p>
                                    <button
                                        v-if="lineas.length > 1"
                                        type="button"
                                        class="text-xs font-semibold text-brand-red hover:text-brand-orange"
                                        @click="quitarLinea(indice)"
                                    >
                                        Quitar
                                    </button>
                                </div>

                                <div class="grid gap-2 sm:grid-cols-3">
                                    <div>
                                        <label
                                            :for="`cotizacion-tamano-${indice}`"
                                            class="block text-xs font-medium text-gray-700"
                                        >
                                            Tamaño
                                        </label>
                                        <select
                                            :id="`cotizacion-tamano-${indice}`"
                                            v-model="linea.tamano"
                                            class="mt-1 w-full rounded-lg border-gray-300 text-sm shadow-xs focus:border-brand-cyan focus:ring-brand-cyan"
                                        >
                                            <option
                                                v-for="tamano in TAMANOS"
                                                :key="tamano"
                                                :value="tamano"
                                            >
                                                {{ tamano }}
                                            </option>
                                        </select>
                                    </div>

                                    <div class="sm:col-span-1">
                                        <label
                                            :for="`cotizacion-color-${indice}`"
                                            class="block text-xs font-medium text-gray-700"
                                        >
                                            Color
                                        </label>
                                        <div class="mt-1 flex items-center gap-2">
                                            <span
                                                class="h-4 w-4 shrink-0 rounded-full ring-1 ring-black/10"
                                                :style="{ backgroundColor: colorHex(linea.color) || '#f3f4f6' }"
                                                aria-hidden="true"
                                            />
                                            <select
                                                :id="`cotizacion-color-${indice}`"
                                                v-model="linea.color"
                                                class="min-w-0 flex-1 rounded-lg border-gray-300 text-sm shadow-xs focus:border-brand-cyan focus:ring-brand-cyan"
                                            >
                                                <option value="">Elige un color</option>
                                                <option
                                                    v-for="color in COLORES"
                                                    :key="color.nombre"
                                                    :value="color.nombre"
                                                >
                                                    {{ color.nombre }}
                                                </option>
                                            </select>
                                        </div>
                                    </div>

                                    <div>
                                        <label
                                            :for="`cotizacion-cantidad-${indice}`"
                                            class="block text-xs font-medium text-gray-700"
                                        >
                                            Cantidad
                                        </label>
                                        <input
                                            :id="`cotizacion-cantidad-${indice}`"
                                            v-model="linea.cantidad"
                                            type="text"
                                            inputmode="numeric"
                                            maxlength="7"
                                            placeholder="Ej. 500"
                                            class="mt-1 w-full rounded-lg border-gray-300 text-sm shadow-xs focus:border-brand-cyan focus:ring-brand-cyan"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <button
                            type="button"
                            class="mt-3 text-sm font-semibold text-brand-purple hover:text-brand-orange disabled:cursor-not-allowed disabled:opacity-50"
                            :disabled="lineas.length >= 8"
                            @click="agregarLinea"
                        >
                            Agregar otro tamaño o color
                        </button>
                        <p v-if="errores.globos" class="mt-2 text-sm text-brand-red" role="alert">
                            {{ errores.globos }}
                        </p>
                    </fieldset>

                    <div class="mt-4">
                        <label for="cotizacion-logo" class="block text-sm font-medium text-gray-700">
                            Logo o texto a imprimir
                            <span class="font-normal text-gray-500">(opcional)</span>
                        </label>
                        <input
                            id="cotizacion-logo"
                            v-model="logo"
                            type="text"
                            maxlength="80"
                            class="mt-1 w-full rounded-lg border-gray-300 text-sm shadow-xs focus:border-brand-cyan focus:ring-brand-cyan"
                        />
                    </div>

                    <div class="mt-4">
                        <label for="cotizacion-nombre" class="block text-sm font-medium text-gray-700">
                            Nombre
                        </label>
                        <input
                            id="cotizacion-nombre"
                            v-model="nombre"
                            type="text"
                            autocomplete="name"
                            maxlength="80"
                            required
                            class="mt-1 w-full rounded-lg border-gray-300 text-sm shadow-xs focus:border-brand-cyan focus:ring-brand-cyan"
                        />
                        <p v-if="errores.nombre" class="mt-1 text-sm text-brand-red" role="alert">
                            {{ errores.nombre }}
                        </p>
                    </div>

                    <div class="mt-4">
                        <label for="cotizacion-telefono" class="block text-sm font-medium text-gray-700">
                            Teléfono
                        </label>
                        <input
                            id="cotizacion-telefono"
                            v-model="telefono"
                            type="tel"
                            autocomplete="tel"
                            maxlength="20"
                            required
                            placeholder="10 dígitos"
                            class="mt-1 w-full rounded-lg border-gray-300 text-sm shadow-xs focus:border-brand-cyan focus:ring-brand-cyan"
                        />
                        <p v-if="errores.telefono" class="mt-1 text-sm text-brand-red" role="alert">
                            {{ errores.telefono }}
                        </p>
                    </div>

                    <div class="mt-5 grid gap-2 sm:grid-cols-2">
                        <button
                            type="submit"
                            class="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-[#25D366] px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#1ebe57]"
                        >
                            Enviar por WhatsApp
                        </button>
                        <button
                            type="button"
                            class="inline-flex cursor-pointer items-center justify-center rounded-full bg-brand-red px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-brand-orange"
                            @click="descargarCotizacion"
                        >
                            Descargar cotización
                        </button>
                    </div>

                    <p v-if="aviso" class="mt-3 text-sm text-gray-700" role="status">
                        {{ aviso }}
                    </p>
                    <a
                        v-if="enlaceWhatsapp"
                        :href="enlaceWhatsapp"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="mt-2 inline-flex text-sm font-semibold text-brand-purple underline"
                    >
                        Abrir WhatsApp
                    </a>
                    <p class="mt-3 text-xs leading-relaxed text-gray-500">
                        El archivo es tu solicitud. Un representante confirma colores,
                        impresión y precio.
                    </p>
                </form>
            </div>
        </div>
    </Teleport>
</template>
