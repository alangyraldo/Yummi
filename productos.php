<?php
include "conexion.php";
?>
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <title>Productos Yummi</title>
    <style>
        body { font-family: Arial, sans-serif; background: #f0f0f0; padding: 20px; }
        .producto { background: #fff; border-radius: 10px; padding: 15px; margin: 10px; display: inline-block; width: 200px; vertical-align: top; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
        .producto h2 { font-size: 18px; margin-bottom: 10px; }
        .producto p { margin: 5px 0; }
        .precio { font-weight: bold; color: #e74c3c; }
        .stock { font-size: 14px; color: #555; }
        .btn { display: block; margin-top: 10px; padding: 8px; background: #3498db; color: #fff; text-align: center; border-radius: 5px; text-decoration: none; }
    </style>
</head>
<body>

<h1>Productos Yummi</h1>

<?php
$sql = "SELECT * FROM productos WHERE disponible = 1";
$result = $conn->query($sql);

if ($result->num_rows > 0) {
    while($row = $result->fetch_assoc()) {
        echo "<div class='producto'>";
        echo "<h2>" . $row['nombre'] . "</h2>";
        echo "<p>" . $row['descripcion'] . "</p>";
        echo "<p class='precio'>$" . $row['precio'] . "</p>";
        echo "<p class='stock'>Stock: " . $row['stock'] . "</p>";
        echo "<a href='#' class='btn'>Agregar al carrito</a>";
        echo "</div>";
    }
} else {
    echo "<p>No hay productos disponibles</p>";
}

