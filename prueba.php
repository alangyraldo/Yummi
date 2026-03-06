<?php
include 'conexion.php';

$sql = "SELECT * FROM usuarios"; // cambia "usuarios" por una tabla que tengas
$resultado = $conn->query($sql);

if ($resultado->num_rows > 0) {
    while ($fila = $resultado->fetch_assoc()) {
        echo "ID: " . $fila["id"] . " - Nombre: " . $fila["nombre"] . " - Email: " . $fila["email"] . "<br>";
    }
} else {
    echo "No hay registros en la tabla.";
}
?>
