document.addEventListener("DOMContentLoaded", () => {
    const $ = go.GraphObject.make;

    // Paso 1: Inicialización del diagrama
    let diagram = $(go.Diagram, "diagram-container", {
        // Usamos TreeLayout para una estructura de mapa mental clara.
        layout: $(go.TreeLayout, {
            angle: 90,
            nodeSpacing: 50,
            layerSpacing: 80
        }),
        "undoManager.isEnabled": true // Habilitar la funcionalidad de deshacer/rehacer.
    });

    // Paso 2: Definición de la plantilla de los nodos
    diagram.nodeTemplate =
        $(go.Node, "Auto",
            { toolTip: $(go.Adornment, "Auto", $(go.Shape, { fill: "#2D2D2D" }), $(go.TextBlock, { margin: 5, stroke: "white" }, new go.Binding("text", "tooltip"))) },
            $(go.Shape, "RoundedRectangle", {
                strokeWidth: 2,
                stroke: null,
                portId: "" // Permite enlaces a/desde el nodo.
            }, new go.Binding("fill", "color")),
            $(go.TextBlock, {
                margin: 10,
                stroke: "#ffffff",
                font: "16px sans-serif",
                wrap: go.TextBlock.WrapFit,
                textAlign: "center"
            }, new go.Binding("text", "text"))
        );

    // Paso 3: Definición de la plantilla de los enlaces
    diagram.linkTemplate =
        $(go.Link, {
            routing: go.Link.Orthogonal,
            corner: 10
        },
        $(go.Shape, { strokeWidth: 2, stroke: "#777" }),
        $(go.Shape, { toArrow: "Standard", fill: "#777", stroke: null })
    );

    // Paso 4: Creación de los datos para ambos modelos

    // --- MODELO MENTAL (USUARIO - VERDE) ---
    const userMentalModel = {
        nodes: [
            { key: "login", text: "Abrir la App", color: "#4CAF50", tooltip: "El usuario solo piensa en 'abrir y entrar'." },
            { key: "transfer", text: "Transferir Dinero", color: "#4CAF50", tooltip: "Un solo paso mental para el usuario." },
            { key: "check", text: "Ver mi Saldo", color: "#4CAF50", tooltip: "Acceso directo a la información." },
            { key: "pay_bill", text: "Pagar Factura", color: "#4CAF50", tooltip: "Acción simple de pago." },
            { key: "logout", text: "Cerrar Sesión", color: "#4CAF50", tooltip: "Salir de forma segura." }
        ],
        // Mantenemos la estructura de árbol para el usuario (Simple)
        links: [
            { from: "login", to: "transfer" },
            { from: "login", to: "check" },
            { from: "login", to: "pay_bill" },
            { from: "transfer", to: "logout" },
            { from: "check", to: "logout" },
            { from: "pay_bill", to: "logout" }
        ]
    };

    // --- MODELO CONCEPTUAL (SISTEMA - ROJO - ¡LINEAL!) ---
    // NOTA: He corregido las 'keys' para que coincidan con tu diagrama lineal.
    const systemConceptualModel = {
        nodes: [
            { key: "login", text: "Inicio de Sesión", color: "#F44336", tooltip: "Petición POST al servidor de auth." },
            { key: "2fa", text: "Auth de 2 Factores (2FA)", color: "#F44336", tooltip: "Validación de token dinámico." },
            { key: "dash", text: "Cargar el Dashboard", color: "#F44336", tooltip: "GET de saldos y movimientos." },
            { key: "select_action", text: "Seleccionar Acción (Transferir/Pagar)", color: "#F44336", tooltip: "El usuario elige la tarea." },
            { key: "transfer_form", text: "Formulario de Transferencia", color: "#F44336", tooltip: "Check de sintaxis y formatos." },
            { key: "verify_balance", text: "Verificar Saldo en Backend", color: "#F44336", tooltip: "Consulta a base de datos central." },
            { key: "validate_recipient", text: "Validar Destinatario", color: "#F44336", tooltip: "Check de cuenta de destino." },
            { key: "execute_transfer", text: "Ejecutar Transacción", color: "#F44336", tooltip: "Operación atómica contable." },
            { key: "generate_receipt", text: "Generar Recibo y Notificación", color: "#F44336", tooltip: "Envío de push y correo." },
            { key: "logout", text: "Cerrar Sesión (Invalida Token)", color: "#F44336", tooltip: "Destruye la sesión en el server." }
        ],
        // ENLACES CORREGIDOS: Secuencia lineal perfecta
        links: [
            { from: "login", to: "2fa" },
            { from: "2fa", to: "dash" },
            { from: "dash", to: "select_action" },
            { from: "select_action", to: "transfer_form" },
            { from: "transfer_form", to: "verify_balance" },
            { from: "verify_balance", to: "validate_recipient" },
            { from: "validate_recipient", to: "execute_transfer" },
            { from: "execute_transfer", to: "generate_receipt" },
            { from: "generate_receipt", to: "logout" }
        ]
    };

    // Paso 5: Función para alternar entre los modelos
    let isUserView = true;
    const toggleButton = document.getElementById("toggleButton");

    const updateDiagram = () => {
        // Cargamos el nuevo modelo completo
        diagram.model = new go.GraphLinksModel(
            isUserView ? userMentalModel.nodes : systemConceptualModel.nodes,
            isUserView ? userMentalModel.links : systemConceptualModel.links
        );
        // Zoom automático para ajustar el contenido a la pantalla
        diagram.zoomToFit();
        diagram.contentAlignment = go.Spot.Center;
    };

    // Inicialización
    updateDiagram();

    // Evento del botón
    toggleButton.addEventListener('click', () => {
        isUserView = !isUserView;
        updateDiagram();
        // Feedback de texto en el botón
        toggleButton.textContent = isUserView 
            ? "Ver Modelo Conceptual del Sistema" 
            : "Ver Modelo Mental del Usuario";
    });
});