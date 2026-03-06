<?php
include("conexion.php");

if ($_SERVER["REQUEST_METHOD"] == "POST") {
    $nombre = $_POST['name'];
    $apellido = $_POST['lastname'];
    $tipo_documento = $_POST['documentType'];
    $numero_documento = $_POST['documentNumber'];
    $email = $_POST['email'];
    $password = password_hash($_POST['password'], PASSWORD_DEFAULT); // Encripta la contraseña
    $rol = "cliente";

    // Revisar si el correo o documento ya existe
    $sql_check = "SELECT * FROM usuarios_register WHERE email = ? OR numero_documento = ?";
    $stmt_check = $conn->prepare($sql_check);
    $stmt_check->bind_param("ss", $email, $numero_documento);
    $stmt_check->execute();
    $resultado = $stmt_check->get_result();

    if ($resultado->num_rows > 0) {
        echo "<script>alert('Usuario o documento ya registrado'); window.history.back();</script>";
        exit;
    }

    // Insertar usuario
    $sql = "INSERT INTO usuarios_register (nombre, apellido, tipo_documento, numero_documento, email, password, rol) VALUES (?, ?, ?, ?, ?, ?, ?)";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("sssssss", $nombre, $apellido, $tipo_documento, $numero_documento, $email, $password, $rol);

    if ($stmt->execute()) {
        echo "<script>alert('Registro exitoso'); window.location.href='login.html';</script>";
    } else {
        echo "<script>alert('Hubo un problema, inténtalo más tarde'); window.history.back();</script>";
    }

    $stmt->close();
    $conn->close();
}
?>
