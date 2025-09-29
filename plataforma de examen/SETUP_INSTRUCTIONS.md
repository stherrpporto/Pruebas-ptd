# Configuración de Google Sheets Integration

Este documento explica cómo configurar la integración con Google Sheets para el sistema de exámenes estudiantiles.

## Paso 1: Crear Google Spreadsheet

1. Ve a [Google Sheets](https://sheets.google.com)
2. Crea una nueva hoja de cálculo
3. Nómbrala "Sistema de Exámenes Estudiantiles"
4. Copia el ID de la hoja de cálculo desde la URL:
   \`\`\`
   https://docs.google.com/spreadsheets/d/[SPREADSHEET_ID]/edit
   \`\`\`

## Paso 2: Configurar Google Apps Script

1. Ve a [Google Apps Script](https://script.google.com)
2. Crea un nuevo proyecto
3. Nómbralo "API Sistema de Exámenes"
4. Reemplaza el código por defecto con el contenido del archivo `scripts/google-apps-script.js`
5. Actualiza las siguientes variables en el código:
   \`\`\`javascript
   const SPREADSHEET_ID = 'TU_SPREADSHEET_ID_AQUI';
   const ADMIN_PASSWORD = 'tu_contraseña_segura_aqui';
   \`\`\`

## Paso 3: Desplegar como Web App

1. En Google Apps Script, haz clic en "Desplegar" > "Nueva implementación"
2. Selecciona tipo: "Aplicación web"
3. Configuración:
   - Descripción: "API Sistema de Exámenes v1"
   - Ejecutar como: "Yo"
   - Quién tiene acceso: "Cualquier persona"
4. Haz clic en "Desplegar"
5. Copia la URL de la aplicación web

## Paso 4: Configurar la Aplicación

1. En el archivo `lib/google-sheets-api.ts`, actualiza:
   \`\`\`typescript
   const GOOGLE_APPS_SCRIPT_URL = 'https://script.google.com/macros/s/TU_SCRIPT_ID/exec'
   \`\`\`

2. Reemplaza las importaciones en los archivos que usan Google Sheets:
   \`\`\`typescript
   // Cambiar de:
   import { ... } from "@/lib/google-sheets"
   
   // A:
   import { ... } from "@/lib/google-sheets-api"
   \`\`\`

## Paso 5: Inicializar las Hojas

1. En Google Apps Script, ejecuta la función `initializeSpreadsheet()` manualmente
2. Esto creará las hojas "Exams" y "AccessCodes" con las columnas correctas

## Paso 6: Configurar Permisos

1. Asegúrate de que la hoja de cálculo tenga los permisos correctos
2. El script debe tener acceso de lectura/escritura a la hoja
3. Prueba la conexión ejecutando algunas funciones desde el editor de Apps Script

## Estructura de las Hojas

### Hoja "Exams"
| ID | Title | Duration | Deadline | DriveLink | IsActive | CreatedAt |
|----|-------|----------|----------|-----------|----------|-----------|

### Hoja "AccessCodes"
| Code | IsActive | CreatedAt | LastUsed |
|------|----------|-----------|----------|

## Seguridad

- Cambia la contraseña de administrador por defecto
- Considera usar variables de entorno para datos sensibles
- Revisa regularmente los logs de acceso en Google Apps Script
- Mantén actualizada la lista de códigos de acceso activos

## Solución de Problemas

### Error de CORS
Si encuentras errores de CORS, asegúrate de que:
- La aplicación web esté desplegada correctamente
- Los permisos estén configurados como "Cualquier persona"
- La URL del script sea correcta

### Error de Permisos
Si hay errores de permisos:
- Verifica que el script tenga acceso a Google Sheets
- Ejecuta `initializeSpreadsheet()` manualmente
- Revisa que el SPREADSHEET_ID sea correcto

### Códigos Duplicados
El sistema previene códigos duplicados automáticamente, pero si ocurre:
- Revisa la función `generateAccessCode()`
- Limpia códigos duplicados manualmente en la hoja
- Reinicia la generación de códigos

## Mantenimiento

- Revisa regularmente los códigos de acceso inactivos
- Limpia exámenes vencidos periódicamente
- Haz respaldos de la hoja de cálculo
- Monitorea el uso de la API en Google Apps Script

## Funciones Disponibles

- `getExams()` - Obtener todos los exámenes activos
- `createExam(examData)` - Crear nuevo examen
- `updateExam(id, updates)` - Actualizar examen existente
- `deleteExam(id)` - Eliminar examen
- `getAccessCodes()` - Obtener todos los códigos de acceso
- `generateAccessCode(length)` - Generar nuevo código
- `deactivateAccessCode(code)` - Desactivar código
- `validateAccessCode(code)` - Validar código de estudiante
- `validateAdminPassword(password)` - Validar contraseña de admin
