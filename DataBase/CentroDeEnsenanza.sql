USE centro_ensenanza_db;
SET NAMES utf8mb4;

DROP PROCEDURE IF EXISTS cargar_demo_centro_ensenanza;

DELIMITER $$
CREATE PROCEDURE cargar_demo_centro_ensenanza()
BEGIN
    DECLARE hash_alumna_demo VARBINARY(60) DEFAULT '$2b$12$w2xMrWor0FOAWzw2c0MSxug9KwMXHjTWrkvX7qZnXpTK0n.ZOtTOe';
    DECLARE hash_docente_demo VARBINARY(60) DEFAULT '$2b$12$8sLr0vt2u1Kfs1vCYRq.lOpbElLL1ITMFP.U/wuzp2x9gFiNk1Ap.';
    DECLARE vinculos_creados INT DEFAULT 0;
    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;

    START TRANSACTION;
    IF NOT EXISTS (SELECT 1 FROM profesores)
        AND NOT EXISTS (SELECT 1 FROM alumnos)
        AND NOT EXISTS (SELECT 1 FROM cursos)
        AND NOT EXISTS (SELECT 1 FROM asignaturas)
        AND NOT EXISTS (SELECT 1 FROM matriculas)
        AND NOT EXISTS (SELECT 1 FROM incidencias)
        AND NOT EXISTS (SELECT 1 FROM aulas)
        AND NOT EXISTS (SELECT 1 FROM clases)
        AND NOT EXISTS (SELECT 1 FROM usuarios) THEN
        INSERT INTO profesores
            (id_profesor, dni, nombre, apellidos, direccion, poblacion,
             fecha_nacimiento, codigo_postal, telefono)
        VALUES
            (1, '91000001', 'Elena', 'Ríos Vega', 'Calle del Arrayán 12', 'Pereira',
             '1984-03-18', '660001', '3000000101'),
            (2, '91000002', 'Camilo', 'Vargas Cano', 'Carrera del Roble 8', 'Dosquebradas',
             '1989-11-07', '661001', '3000000102'),
            (3, '91000003', 'Diana', 'López Naranjo', 'Calle del Bosque 21', 'Pereira',
             '1991-06-25', '660002', '3000000103');

        INSERT INTO alumnos
            (id_alumno, dni, nombre, apellidos, direccion, poblacion,
             fecha_nacimiento, codigo_postal, telefono)
        VALUES
            (1, '82000001', 'Valeria', 'Mora Gil', 'Carrera del Parque 14', 'Pereira',
             '2007-03-10', '660001', '3000000201'),
            (2, '82000002', 'Santiago', 'Luna Marín', 'Calle de las Palmas 23', 'Dosquebradas',
             '2006-12-19', '661001', '3000000202'),
            (3, '82000003', 'Manuela', 'Vélez Ruiz', 'Avenida del Cedro 31', 'Pereira',
             '2007-08-04', '660003', '3000000203'),
            (4, '82000004', 'Andrés', 'Ospina Rojas', 'Calle de la Colina 5', 'Santa Rosa de Cabal',
             '2006-05-27', '661020', '3000000204');

        INSERT INTO cursos (codigo_curso, nombre, id_tutor) VALUES
            ('FUND', 'Fundamentos de computación', 1),
            ('DESA', 'Desarrollo de aplicaciones', 2);

        INSERT INTO asignaturas
            (codigo_asignatura, nombre, horas_semanales, id_profesor, codigo_curso)
        VALUES
            ('ALG', 'Algoritmos', 4, 1, 'FUND'),
            ('MAT', 'Matemática discreta', 3, 3, 'FUND'),
            ('BD', 'Bases de datos', 4, 2, 'DESA'),
            ('WEB', 'Programación web', 4, 1, 'DESA');

        INSERT INTO matriculas (id_alumno, codigo_asignatura, nota) VALUES
            (1, 'ALG', 4.50), (1, 'MAT', 4.10),
            (2, 'ALG', 3.70), (2, 'MAT', NULL),
            (3, 'BD', 5.00),  (3, 'WEB', 4.80),
            (4, 'BD', NULL),  (4, 'WEB', 3.95);

        INSERT INTO incidencias
            (id_incidencia, id_alumno, codigo_asignatura, fecha, descripcion)
        VALUES
            (1, 2, 'ALG', '2026-11-09', 'Ausencia justificada en la práctica de algoritmos.'),
            (2, 2, 'ALG', '2026-11-16', 'Entregó la práctica de recuperación acordada.'),
            (3, 4, 'WEB', '2026-11-12', 'Se reprogramó la presentación del proyecto.');

        INSERT INTO aulas (codigo_aula, piso, numero_pupitres) VALUES
            ('A-101', 1, 30),
            ('LAB-201', 2, 24),
            ('A-202', 2, 36);

        INSERT INTO clases (codigo_aula, fecha, hora, codigo_asignatura) VALUES
            ('A-101',   '2026-11-09', '08:00:00', 'ALG'),
            ('A-202',   '2026-11-09', '11:00:00', 'MAT'),
            ('LAB-201', '2026-11-10', '10:00:00', 'BD'),
            ('LAB-201', '2026-11-12', '14:00:00', 'WEB'),
            ('LAB-201', '2026-11-16', '08:00:00', 'ALG'),
            ('A-101',   '2026-11-16', '10:00:00', 'MAT'),
            ('A-202',   '2026-11-17', '10:00:00', 'BD'),
            ('LAB-201', '2026-11-19', '14:00:00', 'WEB');

        INSERT INTO usuarios (usuario, password, imagen, rol) VALUES
            ('admin_demo', '$2b$12$wq7AS1HjLsxYhudiYkd9LeZyXGA5Tw4k2jHfMvS6QgFSETInE6eDy', NULL, 'admin'),
            ('usuario_demo', hash_alumna_demo, NULL, 'usuario'),
            ('moderador_demo', hash_docente_demo, NULL, 'moderador');
    END IF;

    -- Se reconoce cada cuenta original por su nombre, rol y hash de demostración.
    -- La ficha debe coincidir con la persona de prueba y ambas partes deben estar libres.
    UPDATE alumnos AS ficha
    JOIN usuarios AS cuenta
      ON cuenta.usuario = 'usuario_demo' AND cuenta.rol = 'usuario'
     AND CAST(cuenta.password AS BINARY) = hash_alumna_demo
    LEFT JOIN alumnos AS alumno_vinculado ON alumno_vinculado.id_usuario = cuenta.id
    LEFT JOIN profesores AS profesor_vinculado ON profesor_vinculado.id_usuario = cuenta.id
    SET ficha.id_usuario = cuenta.id
    WHERE ficha.id_alumno = 1 AND ficha.dni = '82000001'
      AND ficha.nombre = 'Valeria' AND ficha.apellidos = 'Mora Gil'
      AND ficha.fecha_nacimiento = '2007-03-10' AND ficha.id_usuario IS NULL
      AND alumno_vinculado.id_alumno IS NULL AND profesor_vinculado.id_profesor IS NULL;
    SET vinculos_creados = ROW_COUNT();

    UPDATE profesores AS ficha
    JOIN usuarios AS cuenta
      ON cuenta.usuario = 'moderador_demo' AND cuenta.rol = 'moderador'
     AND CAST(cuenta.password AS BINARY) = hash_docente_demo
    LEFT JOIN profesores AS profesor_vinculado ON profesor_vinculado.id_usuario = cuenta.id
    LEFT JOIN alumnos AS alumno_vinculado ON alumno_vinculado.id_usuario = cuenta.id
    SET ficha.id_usuario = cuenta.id
    WHERE ficha.id_profesor = 1 AND ficha.dni = '91000001'
      AND ficha.nombre = 'Elena' AND ficha.apellidos = 'Ríos Vega'
      AND ficha.fecha_nacimiento = '1984-03-18' AND ficha.id_usuario IS NULL
      AND profesor_vinculado.id_profesor IS NULL AND alumno_vinculado.id_alumno IS NULL;
    SET vinculos_creados = vinculos_creados + ROW_COUNT();

    COMMIT;
    SELECT vinculos_creados AS asociaciones_demo_creadas;
END$$
DELIMITER ;

CALL cargar_demo_centro_ensenanza();
DROP PROCEDURE cargar_demo_centro_ensenanza;