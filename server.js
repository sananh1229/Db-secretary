const express = require('express');
const mysql = require('mysql2');
const multer = require('multer');
const path = require('path');
const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public')); // ເກັບໄຟລ໌ Frontend (HTML/CSS/JS)
app.use('/uploads', express.static('uploads')); // ເປີດໃຫ້ເຂົ້າເຖິງໂຟນເດີເກັບ PDF

// ເຊື່ອມຕໍ່ກັບ phpMyAdmin (MySQL) - Database ຊື່ໃໝ່
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',      
    password: '',      
    database: 'governor_office_db' 
});

db.connect(err => {
    if (err) {
        console.error('Database connection failed: ' + err.stack);
        return;
    }
    console.log('Connected to MySQL Database: governor_office_db');
});

// ຕັ້ງຄ່າການ Upload ໄຟລ໌ PDF
const storage = multer.diskStorage({
    destination: './uploads/',
    filename: (req, file, cb) => {
        cb(null, 'DOC-' + Date.now() + path.extname(file.originalname));
    }
});
const upload = multer({ storage: storage });

// API: ບັນທຶກເອກະສານໃໝ່
app.post('/api/documents', upload.single('pdf_file'), (req, res) => {
    const { 
        doc_type, doc_number, doc_title, 
        direction_secretary_party, direction_governor, 
        direction_head_office, direction_deputy_office 
    } = req.body;
    
    const pdf_path = req.file ? `/uploads/${req.file.filename}` : null;

    const sql = `INSERT INTO documents 
    (doc_type, doc_number, doc_title, pdf_path, direction_secretary_party, direction_governor, direction_head_office, direction_deputy_office) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;
    
    db.query(sql, [
        doc_type, doc_number, doc_title, pdf_path, 
        direction_secretary_party, direction_governor, 
        direction_head_office, direction_deputy_office
    ], (err, result) => {
        if (err) return res.status(500).send(err);
        res.redirect('/'); // ບັນທຶກສຳເລັດແລ້ວໃຫ້ກັບມາໜ້າຫຼັກທັນທີ
    });
});

// API: ຄົ້ນຫາ ແລະ ດຶງຂໍ້ມູນເອກະສານທັງໝົດ
app.get('/api/documents', (req, res) => {
    const search = req.query.search || '';
    const sql = `SELECT * FROM documents 
                 WHERE doc_number LIKE ? OR doc_title LIKE ? 
                 ORDER BY id DESC`;
    
    db.query(sql, [`%${search}%`, `%${search}%`], (err, results) => {
        if (err) return res.status(500).send(err);
        res.json(results);
    });
});

// Start Server ທີ່ Port 3000
app.listen(3000, () => console.log('Server is running on http://localhost:3000'));