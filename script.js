class FileConverter {
    constructor() {
        this.files = [];
        this.fileIdCounter = 0;
        this.supportedFormats = {
            image: {
                input: ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'svg', 'ico', 'tiff', 'tif'],
                output: ['jpg', 'png', 'gif', 'webp']
            },
            document: {
                input: ['txt', 'json', 'csv', 'xml', 'html', 'css', 'js', 'md', 'log', 'ini', 'conf', 'yaml', 'yml', 'xlsx', 'xls', 'docx', 'doc', 'pdf'],
                output: ['txt', 'json', 'csv', 'xml', 'html']
            }
        };
        
        this.fileTypeCategories = {
            document: ['doc', 'docx', 'pdf', 'xls', 'xlsx', 'ppt', 'pptx', 'odt', 'ods', 'odp', 'rtf', 'txt', 'json', 'csv', 'xml', 'html', 'css', 'js', 'md'],
            image: ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'svg', 'ico', 'tiff', 'tif'],
            audio: ['mp3', 'wav', 'flac', 'aac', 'ogg', 'wma', 'm4a'],
            video: ['mp4', 'avi', 'mov', 'wmv', 'flv', 'mkv', 'webm'],
            archive: ['zip', 'rar', '7z', 'tar', 'gz', 'bz2'],
            executable: ['exe', 'msi', 'app', 'dmg', 'pkg'],
            code: ['js', 'ts', 'py', 'java', 'c', 'cpp', 'cs', 'go', 'rs', 'rb', 'php', 'swift', 'kt']
        };
        
        this.init();
    }
    
    init() {
        this.bindElements();
        this.bindEvents();
        this.updateUI();
    }
    
    bindElements() {
        this.elements = {
            dropZone: document.getElementById('dropZone'),
            fileInput: document.getElementById('fileInput'),
            selectFilesBtn: document.getElementById('selectFilesBtn'),
            fileListSection: document.getElementById('fileListSection'),
            fileList: document.getElementById('fileList'),
            clearAllBtn: document.getElementById('clearAllBtn'),
            convertAllBtn: document.getElementById('convertAllBtn'),
            settingsSection: document.getElementById('settingsSection'),
            outputFormat: document.getElementById('outputFormat'),
            imageSettings: document.getElementById('imageSettings'),
            imageQuality: document.getElementById('imageQuality'),
            qualityValue: document.getElementById('qualityValue'),
            progressModal: document.getElementById('progressModal'),
            progressBar: document.getElementById('progressBar'),
            progressFill: document.getElementById('progressFill'),
            progressText: document.getElementById('progressText'),
            progressDetails: document.getElementById('progressDetails')
        };
    }
    
    bindEvents() {
        const { dropZone, fileInput, selectFilesBtn, clearAllBtn, convertAllBtn, imageQuality, outputFormat } = this.elements;
        
        // 拖拽上传事件
        dropZone.addEventListener('dragover', (e) => this.handleDragOver(e));
        dropZone.addEventListener('dragleave', (e) => this.handleDragLeave(e));
        dropZone.addEventListener('drop', (e) => this.handleDrop(e));
        dropZone.addEventListener('click', () => fileInput.click());
        
        // 按钮事件
        selectFilesBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            fileInput.click();
        });
        
        fileInput.addEventListener('change', (e) => this.handleFileSelect(e));
        clearAllBtn.addEventListener('click', () => this.clearAllFiles());
        convertAllBtn.addEventListener('click', () => this.convertAllFiles());
        
        // 图像质量滑块事件
        imageQuality.addEventListener('input', (e) => {
            this.elements.qualityValue.textContent = Math.round(e.target.value * 100) + '%';
        });
        
        // 输出格式变化事件
        outputFormat.addEventListener('change', () => this.updateImageSettingsVisibility());
    }
    
    handleDragOver(e) {
        e.preventDefault();
        e.stopPropagation();
        this.elements.dropZone.classList.add('drag-over');
    }
    
    handleDragLeave(e) {
        e.preventDefault();
        e.stopPropagation();
        this.elements.dropZone.classList.remove('drag-over');
    }
    
    handleDrop(e) {
        e.preventDefault();
        e.stopPropagation();
        this.elements.dropZone.classList.remove('drag-over');
        
        const files = Array.from(e.dataTransfer.files);
        this.addFiles(files);
    }
    
    handleFileSelect(e) {
        const files = Array.from(e.target.files);
        this.addFiles(files);
        e.target.value = '';
    }
    
    addFiles(newFiles) {
        for (const file of newFiles) {
            const fileInfo = this.getFileInfo(file);
            
            const isDuplicate = this.files.some(f => 
                f.name === file.name && f.size === file.size && f.lastModified === file.lastModified
            );
            
            if (isDuplicate) {
                continue;
            }
            
            const fileItem = {
                id: ++this.fileIdCounter,
                file: file,
                name: file.name,
                size: file.size,
                lastModified: file.lastModified,
                extension: fileInfo.extension,
                type: fileInfo.type,
                isConvertible: this.isFileSupported(fileInfo.extension),
                status: 'pending',
                progress: 0
            };
            
            this.files.push(fileItem);
        }
        
        this.updateUI();
    }
    
    getFileInfo(file) {
        const nameParts = file.name.split('.');
        const extension = nameParts.length > 1 ? nameParts.pop().toLowerCase() : '';
        
        let type = 'other';
        for (const [category, extensions] of Object.entries(this.fileTypeCategories)) {
            if (extensions.includes(extension)) {
                type = category;
                break;
            }
        }
        
        return { extension, type };
    }
    
    isFileSupported(extension) {
        return this.supportedFormats.image.input.includes(extension) ||
               this.supportedFormats.document.input.includes(extension);
    }
    
    updateUI() {
        this.updateFileList();
        this.updateOutputFormatOptions();
        this.updateImageSettingsVisibility();
        
        if (this.files.length > 0) {
            this.elements.fileListSection.style.display = 'block';
            this.elements.settingsSection.style.display = 'block';
        } else {
            this.elements.fileListSection.style.display = 'none';
            this.elements.settingsSection.style.display = 'none';
        }
    }
    
    updateFileList() {
        const { fileList } = this.elements;
        fileList.innerHTML = '';
        
        for (const fileItem of this.files) {
            const fileElement = this.createFileItemElement(fileItem);
            fileList.appendChild(fileElement);
        }
    }
    
    createFileItemElement(fileItem) {
        const div = document.createElement('div');
        div.className = 'file-item';
        div.dataset.id = fileItem.id;
        
        const fileIcon = this.getFileIconClass(fileItem.type);
        const fileExtension = fileItem.extension.toUpperCase() || 'FILE';
        const fileSize = this.formatFileSize(fileItem.size);
        
        let statusClass = 'pending';
        let statusText = '等待转换';
        
        if (!fileItem.isConvertible) {
            statusClass = 'pending';
            statusText = '待处理';
        } else if (fileItem.status === 'converting') {
            statusClass = 'converting';
            statusText = '转换中...';
        } else if (fileItem.status === 'completed') {
            statusClass = 'completed';
            statusText = '已完成';
        } else if (fileItem.status === 'error') {
            statusClass = 'error';
            statusText = '转换失败';
        }
        
        let convertibilityInfo = '';
        if (!fileItem.isConvertible) {
            convertibilityInfo = `<span style="color: #f59e0b; font-size: 0.8rem; margin-left: 8px;">(格式暂不支持直接转换)</span>`;
        }
        
        div.innerHTML = `
            <div class="file-icon ${fileIcon}">${fileExtension}</div>
            <div class="file-info">
                <div class="file-name">${fileItem.name}${convertibilityInfo}</div>
                <div class="file-details">
                    <span>大小: ${fileSize}</span>
                    <span>格式: ${fileItem.extension.toUpperCase()}</span>
                    <span>类型: ${this.getFileTypeDisplayName(fileItem.type)}</span>
                </div>
            </div>
            <span class="file-status ${statusClass}">${statusText}</span>
            <button class="btn btn-danger remove-btn" data-id="${fileItem.id}">移除</button>
            ${fileItem.status === 'completed' ? `<button class="btn btn-success download-btn" data-id="${fileItem.id}">下载</button>` : ''}
        `;
        
        div.querySelector('.remove-btn').addEventListener('click', (e) => {
            e.stopPropagation();
            this.removeFile(fileItem.id);
        });
        
        const downloadBtn = div.querySelector('.download-btn');
        if (downloadBtn) {
            downloadBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                this.downloadFile(fileItem.id);
            });
        }
        
        return div;
    }
    
    getFileIconClass(type) {
        switch (type) {
            case 'image':
                return 'image';
            case 'document':
            case 'code':
                return 'document';
            case 'audio':
            case 'video':
            case 'archive':
            case 'executable':
            default:
                return 'other';
        }
    }
    
    getFileTypeDisplayName(type) {
        const typeNames = {
            image: '图像',
            document: '文档',
            audio: '音频',
            video: '视频',
            archive: '压缩包',
            executable: '可执行文件',
            code: '代码',
            other: '其他'
        };
        return typeNames[type] || '其他';
    }
    
    formatFileSize(bytes) {
        if (bytes === 0) return '0 B';
        
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
    
    updateOutputFormatOptions() {
        const { outputFormat } = this.elements;
        const currentValue = outputFormat.value;
        
        outputFormat.innerHTML = '';
        
        const fileTypes = new Set(this.files.map(f => f.type));
        const availableFormats = new Set();
        
        if (fileTypes.has('image')) {
            this.supportedFormats.image.output.forEach(format => availableFormats.add(format));
        }
        
        if (fileTypes.has('document')) {
            this.supportedFormats.document.output.forEach(format => availableFormats.add(format));
        }
        
        if (availableFormats.size === 0) {
            const option = document.createElement('option');
            option.value = '';
            option.textContent = '请选择可转换的文件';
            outputFormat.appendChild(option);
            return;
        }
        
        const sortedFormats = Array.from(availableFormats).sort();
        
        for (const format of sortedFormats) {
            const option = document.createElement('option');
            option.value = format;
            option.textContent = format.toUpperCase();
            if (format === currentValue) {
                option.selected = true;
            }
            outputFormat.appendChild(option);
        }
    }
    
    updateImageSettingsVisibility() {
        const { imageSettings, outputFormat } = this.elements;
        const selectedFormat = outputFormat.value;
        
        if (this.supportedFormats.image.output.includes(selectedFormat)) {
            imageSettings.style.display = 'flex';
        } else {
            imageSettings.style.display = 'none';
        }
    }
    
    removeFile(fileId) {
        this.files = this.files.filter(f => f.id !== fileId);
        this.updateUI();
    }
    
    clearAllFiles() {
        if (this.files.length === 0) return;
        
        if (confirm('确定要清空所有文件吗？')) {
            this.files = [];
            this.updateUI();
        }
    }
    
    async convertAllFiles() {
        const { outputFormat, imageQuality } = this.elements;
        const targetFormat = outputFormat.value;
        
        if (!targetFormat) {
            alert('请选择输出格式');
            return;
        }
        
        if (this.files.length === 0) {
            alert('请先选择文件');
            return;
        }
        
        const quality = parseFloat(imageQuality.value);
        
        this.showProgressModal();
        this.resetProgress();
        
        const failedFiles = [];
        const successFiles = [];
        
        try {
            for (let i = 0; i < this.files.length; i++) {
                const fileItem = this.files[i];
                
                this.updateFileStatus(fileItem.id, 'converting');
                this.updateProgressDetail(fileItem.id, fileItem.name, 'converting');
                
                try {
                    const result = await this.convertFile(fileItem, targetFormat, quality);
                    
                    fileItem.convertedBlob = result.blob;
                    fileItem.convertedName = this.getConvertedFileName(fileItem.name, targetFormat);
                    
                    this.updateFileStatus(fileItem.id, 'completed');
                    this.updateProgressDetail(fileItem.id, fileItem.name, 'completed');
                    successFiles.push(fileItem.name);
                    
                } catch (error) {
                    console.error('转换失败:', error);
                    this.updateFileStatus(fileItem.id, 'error');
                    this.updateProgressDetail(fileItem.id, fileItem.name, 'error');
                    failedFiles.push({
                        name: fileItem.name,
                        message: error.message
                    });
                }
                
                const progress = ((i + 1) / this.files.length) * 100;
                this.updateProgress(progress);
            }
            
            this.updateUI();
            
        } finally {
            setTimeout(() => {
                this.hideProgressModal();
                
                if (failedFiles.length > 0) {
                    let message = `转换完成！\n\n成功: ${successFiles.length} 个文件\n失败: ${failedFiles.length} 个文件\n\n`;
                    
                    if (failedFiles.length > 0) {
                        message += '失败的文件：\n';
                        failedFiles.forEach((file, index) => {
                            message += `${index + 1}. ${file.name}\n   原因: ${file.message}\n`;
                        });
                    }
                    
                    alert(message);
                } else if (successFiles.length > 0) {
                    alert(`🎉 全部转换完成！\n\n成功转换 ${successFiles.length} 个文件`);
                }
            }, 1000);
        }
    }
    
    async convertFile(fileItem, targetFormat, quality) {
        const file = fileItem.file;
        const extension = fileItem.extension.toLowerCase();
        const fileType = fileItem.type;
        
        if (!fileItem.isConvertible) {
            throw new Error(`当前暂不支持 ${fileItem.extension.toUpperCase()} 格式的直接转换。\n\n提示：\n- 图像格式（JPG/PNG/GIF/WEBP等）：支持相互转换\n- 文档格式（TXT/JSON/CSV/XML/HTML等）：支持相互转换\n- Excel格式（XLSX/XLS）：可转换为TXT/CSV/HTML等\n- Word格式（DOCX）：可转换为TXT/HTML等\n- PDF格式：可转换为TXT/HTML等\n\n所有转换均在本地完成，保护您的隐私安全。`);
        }
        
        if (fileType === 'image') {
            return this.convertImage(file, targetFormat, quality);
        }
        
        if (extension === 'xlsx' || extension === 'xls') {
            return this.convertExcel(file, targetFormat);
        }
        
        if (extension === 'docx') {
            return this.convertWord(file, targetFormat);
        }
        
        if (extension === 'pdf') {
            return this.convertPdf(file, targetFormat);
        }
        
        if (fileType === 'document' || fileType === 'code') {
            return this.convertDocument(file, targetFormat);
        }
        
        throw new Error('不支持的文件类型');
    }
    
    async convertExcel(file, targetFormat) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            
            reader.onload = (e) => {
                try {
                    const data = new Uint8Array(e.target.result);
                    const workbook = XLSX.read(data, { type: 'array' });
                    
                    let extractedContent = '';
                    let csvContent = '';
                    let htmlContent = '';
                    
                    workbook.SheetNames.forEach((sheetName, index) => {
                        const worksheet = workbook.Sheets[sheetName];
                        
                        const sheetCsv = XLSX.utils.sheet_to_csv(worksheet);
                        if (sheetCsv.trim()) {
                            if (csvContent) csvContent += '\n\n';
                            csvContent += `--- Sheet: ${sheetName} ---\n${sheetCsv}`;
                        }
                        
                        const sheetTxt = XLSX.utils.sheet_to_txt(worksheet);
                        if (sheetTxt.trim()) {
                            if (extractedContent) extractedContent += '\n\n';
                            extractedContent += `=== Worksheet: ${sheetName} ===\n${sheetTxt}`;
                        }
                        
                        const sheetHtml = XLSX.utils.sheet_to_html(worksheet);
                        if (htmlContent) htmlContent += '<hr>';
                        htmlContent += `<h3>工作表: ${sheetName}</h3>\n${sheetHtml}`;
                    });
                    
                    let finalContent = '';
                    let mimeType = 'text/plain';
                    
                    switch (targetFormat.toLowerCase()) {
                        case 'csv':
                            mimeType = 'text/csv';
                            finalContent = csvContent || extractedContent;
                            break;
                        case 'html':
                            mimeType = 'text/html';
                            finalContent = `<!DOCTYPE html>\n<html>\n<head>\n    <meta charset="UTF-8">\n    <meta http-equiv="Content-Type" content="text/html; charset=UTF-8">\n    <title>Excel Document</title>\n    <style>\n        table { border-collapse: collapse; margin: 10px 0; }\n        th, td { border: 1px solid #ccc; padding: 8px; text-align: left; }\n        h3 { color: #333; margin-top: 20px; }\n        hr { border: none; border-top: 2px solid #eee; margin: 20px 0; }\n    </style>\n</head>\n<body>\n${htmlContent || '<pre>' + this.escapeHtml(extractedContent) + '</pre>'}\n</body>\n</html>`;
                            break;
                        case 'json':
                            mimeType = 'application/json';
                            const jsonData = {};
                            workbook.SheetNames.forEach((sheetName) => {
                                const worksheet = workbook.Sheets[sheetName];
                                jsonData[sheetName] = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
                            });
                            finalContent = JSON.stringify(jsonData, null, 2);
                            break;
                        case 'xml':
                            mimeType = 'application/xml';
                            finalContent = `<?xml version="1.0" encoding="UTF-8"?>\n<workbook>\n${workbook.SheetNames.map((sheetName) => {
                                const worksheet = workbook.Sheets[sheetName];
                                const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
                                return `    <sheet name="${sheetName}">\n${jsonData.map((row, rowIndex) => 
                                    `        <row index="${rowIndex + 1}">\n${row.map((cell, colIndex) => 
                                        `            <cell column="${String.fromCharCode(65 + colIndex)}">${this.escapeHtml(String(cell || ''))}</cell>`
                                    ).join('\n')}\n        </row>`
                                ).join('\n')}\n    </sheet>`;
                            }).join('\n')}\n</workbook>`;
                            break;
                        default:
                            mimeType = 'text/plain;charset=UTF-8';
                            finalContent = extractedContent;
                    }
                    
                    const blob = new Blob(['\ufeff' + finalContent], { type: mimeType + ';charset=UTF-8' });
                    resolve({ blob, mimeType });
                    
                } catch (error) {
                    reject(new Error(`Excel文件解析失败: ${error.message}`));
                }
            };
            
            reader.onerror = () => {
                reject(new Error('文件读取失败'));
            };
            
            reader.readAsArrayBuffer(file);
        });
    }
    
    async convertWord(file, targetFormat) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            
            reader.onload = async (e) => {
                try {
                    const arrayBuffer = e.target.result;
                    
                    let textContent = '';
                    let htmlContent = '';
                    
                    try {
                        const result = await mammoth.convertToHtml({ arrayBuffer: arrayBuffer });
                        htmlContent = result.value;
                        
                        const tempDiv = document.createElement('div');
                        tempDiv.innerHTML = htmlContent;
                        textContent = tempDiv.textContent || tempDiv.innerText;
                    } catch (mammothError) {
                        console.log('Mammoth转换失败，尝试其他方法:', mammothError);
                        textContent = '无法提取文档内容。DOCX格式解析需要特定的库支持。';
                        htmlContent = '<p>无法提取文档内容。DOCX格式解析需要特定的库支持。</p>';
                    }
                    
                    let finalContent = '';
                    let mimeType = 'text/plain';
                    
                    switch (targetFormat.toLowerCase()) {
                        case 'html':
                            mimeType = 'text/html';
                            finalContent = `<!DOCTYPE html>\n<html>\n<head>\n    <meta charset="UTF-8">\n    <meta http-equiv="Content-Type" content="text/html; charset=UTF-8">\n    <title>Word Document</title>\n    <style>\n        body { font-family: Arial, sans-serif; line-height: 1.6; margin: 40px; }\n        h1, h2, h3 { color: #333; }\n        p { margin: 10px 0; }\n        table { border-collapse: collapse; margin: 10px 0; }\n        th, td { border: 1px solid #ccc; padding: 8px; }\n    </style>\n</head>\n<body>\n${htmlContent}\n</body>\n</html>`;
                            break;
                        case 'json':
                            mimeType = 'application/json';
                            finalContent = JSON.stringify({ 
                                text: textContent,
                                html: htmlContent
                            }, null, 2);
                            break;
                        case 'xml':
                            mimeType = 'application/xml';
                            finalContent = `<?xml version="1.0" encoding="UTF-8"?>\n<document>\n    <text><![CDATA[${textContent}]]></text>\n    <html><![CDATA[${htmlContent}]]></html>\n</document>`;
                            break;
                        case 'csv':
                            mimeType = 'text/csv';
                            finalContent = this.textToCsv(textContent);
                            break;
                        default:
                            mimeType = 'text/plain;charset=UTF-8';
                            finalContent = textContent;
                    }
                    
                    const blob = new Blob(['\ufeff' + finalContent], { type: mimeType + ';charset=UTF-8' });
                    resolve({ blob, mimeType });
                    
                } catch (error) {
                    reject(new Error(`Word文档解析失败: ${error.message}`));
                }
            };
            
            reader.onerror = () => {
                reject(new Error('文件读取失败'));
            };
            
            reader.readAsArrayBuffer(file);
        });
    }
    
    async convertPdf(file, targetFormat) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            
            reader.onload = async (e) => {
                try {
                    const arrayBuffer = e.target.result;
                    const typedArray = new Uint8Array(arrayBuffer);
                    
                    let textContent = '';
                    let htmlContent = '';
                    
                    try {
                        const pdf = await pdfjsLib.getDocument({ data: typedArray }).promise;
                        const totalPages = pdf.numPages;
                        
                        let allText = [];
                        let htmlParts = [];
                        
                        for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
                            const page = await pdf.getPage(pageNum);
                            const textContentObj = await page.getTextContent();
                            
                            const pageText = textContentObj.items.map(item => item.str).join(' ');
                            if (pageText.trim()) {
                                allText.push(`--- Page ${pageNum} ---\n${pageText}`);
                                htmlParts.push(`<div class="page"><h3>第 ${pageNum} 页</h3><p>${this.escapeHtml(pageText)}</p></div>`);
                            }
                        }
                        
                        textContent = allText.join('\n\n');
                        htmlContent = htmlParts.join('\n');
                        
                    } catch (pdfError) {
                        console.log('PDF.js解析失败:', pdfError);
                        textContent = '无法提取PDF内容。PDF格式解析需要PDF.js库支持。';
                        htmlContent = '<p>无法提取PDF内容。PDF格式解析需要PDF.js库支持。</p>';
                    }
                    
                    let finalContent = '';
                    let mimeType = 'text/plain';
                    
                    switch (targetFormat.toLowerCase()) {
                        case 'html':
                            mimeType = 'text/html';
                            finalContent = `<!DOCTYPE html>\n<html>\n<head>\n    <meta charset="UTF-8">\n    <meta http-equiv="Content-Type" content="text/html; charset=UTF-8">\n    <title>PDF Document</title>\n    <style>\n        body { font-family: Arial, sans-serif; line-height: 1.6; margin: 40px; }\n        .page { margin: 20px 0; padding: 20px; border: 1px solid #eee; border-radius: 8px; }\n        h3 { color: #333; border-bottom: 1px solid #eee; padding-bottom: 10px; }\n        p { margin: 10px 0; white-space: pre-wrap; }\n    </style>\n</head>\n<body>\n${htmlContent || '<pre>' + this.escapeHtml(textContent) + '</pre>'}\n</body>\n</html>`;
                            break;
                        case 'json':
                            mimeType = 'application/json';
                            finalContent = JSON.stringify({ 
                                text: textContent,
                                html: htmlContent
                            }, null, 2);
                            break;
                        case 'xml':
                            mimeType = 'application/xml';
                            finalContent = `<?xml version="1.0" encoding="UTF-8"?>\n<document>\n    <text><![CDATA[${textContent}]]></text>\n    <html><![CDATA[${htmlContent}]]></html>\n</document>`;
                            break;
                        case 'csv':
                            mimeType = 'text/csv';
                            finalContent = this.textToCsv(textContent);
                            break;
                        default:
                            mimeType = 'text/plain;charset=UTF-8';
                            finalContent = textContent;
                    }
                    
                    const blob = new Blob(['\ufeff' + finalContent], { type: mimeType + ';charset=UTF-8' });
                    resolve({ blob, mimeType });
                    
                } catch (error) {
                    reject(new Error(`PDF解析失败: ${error.message}`));
                }
            };
            
            reader.onerror = () => {
                reject(new Error('文件读取失败'));
            };
            
            reader.readAsArrayBuffer(file);
        });
    }
    
    async convertImage(file, targetFormat, quality) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            
            reader.onload = (e) => {
                const img = new Image();
                
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    canvas.width = img.width;
                    canvas.height = img.height;
                    
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(img, 0, 0);
                    
                    let mimeType;
                    switch (targetFormat.toLowerCase()) {
                        case 'jpg':
                        case 'jpeg':
                            mimeType = 'image/jpeg';
                            break;
                        case 'png':
                            mimeType = 'image/png';
                            break;
                        case 'gif':
                            mimeType = 'image/gif';
                            break;
                        case 'webp':
                            mimeType = 'image/webp';
                            break;
                        default:
                            mimeType = 'image/png';
                    }
                    
                    canvas.toBlob(
                        (blob) => {
                            if (blob) {
                                resolve({ blob, mimeType });
                            } else {
                                reject(new Error('转换失败'));
                            }
                        },
                        mimeType,
                        quality
                    );
                };
                
                img.onerror = () => {
                    reject(new Error('图像加载失败'));
                };
                
                img.src = e.target.result;
            };
            
            reader.onerror = () => {
                reject(new Error('文件读取失败'));
            };
            
            reader.readAsDataURL(file);
        });
    }
    
    async convertDocument(file, targetFormat) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            
            reader.onload = async (e) => {
                try {
                    const arrayBuffer = e.target.result;
                    const content = await this.decodeTextWithEncodingDetection(arrayBuffer, file.name);
                    let mimeType = 'text/plain';
                    let finalContent = content;
                    
                    switch (targetFormat.toLowerCase()) {
                        case 'json':
                            mimeType = 'application/json';
                            try {
                                const parsed = JSON.parse(finalContent);
                                finalContent = JSON.stringify(parsed, null, 2);
                            } catch {
                                finalContent = JSON.stringify({ text: finalContent }, null, 2);
                            }
                            break;
                        case 'html':
                            mimeType = 'text/html';
                            finalContent = `<!DOCTYPE html>\n<html>\n<head>\n    <meta charset="UTF-8">\n    <meta http-equiv="Content-Type" content="text/html; charset=UTF-8">\n    <title>Document</title>\n</head>\n<body>\n    <pre>${this.escapeHtml(finalContent)}</pre>\n</body>\n</html>`;
                            break;
                        case 'xml':
                            mimeType = 'application/xml';
                            finalContent = `<?xml version="1.0" encoding="UTF-8"?>\n<document>\n    <content><![CDATA[${finalContent}]]></content>\n</document>`;
                            break;
                        case 'csv':
                            mimeType = 'text/csv';
                            finalContent = this.textToCsv(finalContent);
                            break;
                        default:
                            mimeType = 'text/plain;charset=UTF-8';
                    }
                    
                    const blob = new Blob(['\ufeff' + finalContent], { type: mimeType + ';charset=UTF-8' });
                    resolve({ blob, mimeType });
                    
                } catch (error) {
                    reject(error);
                }
            };
            
            reader.onerror = () => {
                reject(new Error('文件读取失败'));
            };
            
            reader.readAsArrayBuffer(file);
        });
    }
    
    async decodeTextWithEncodingDetection(arrayBuffer, fileName) {
        const bytes = new Uint8Array(arrayBuffer);
        
        console.log('=== 编码检测开始 ===');
        console.log('文件名:', fileName);
        console.log('文件大小:', bytes.length, 'bytes');
        
        if (bytes.length === 0) {
            console.log('文件为空');
            return '';
        }
        
        if (this.hasUtf8Bom(bytes)) {
            console.log('检测到UTF-8 BOM');
            return new TextDecoder('utf-8').decode(bytes.slice(3));
        }
        
        const encodingsToTry = [
            { name: 'UTF-8', label: 'utf-8' },
            { name: 'GBK', label: 'gbk' },
            { name: 'GB2312', label: 'gb2312' },
            { name: 'GB18030', label: 'gb18030' },
            { name: 'Big5', label: 'big5' },
            { name: 'UTF-16LE', label: 'utf-16le' },
            { name: 'UTF-16BE', label: 'utf-16be' }
        ];
        
        const results = [];
        
        for (const encoding of encodingsToTry) {
            try {
                const decoder = new TextDecoder(encoding.label, { fatal: false });
                const decoded = decoder.decode(bytes);
                const quality = this.evaluateTextQuality(decoded, bytes, encoding.label);
                
                results.push({
                    encoding: encoding.name,
                    label: encoding.label,
                    text: decoded,
                    quality: quality
                });
                
                console.log(`编码 ${encoding.name}: 质量评分 = ${quality.score}, 有效字符 = ${quality.validChars}%, 控制字符 = ${quality.controlChars}%`);
                
            } catch (e) {
                console.log(`编码 ${encoding.name} 解码失败:`, e.message);
            }
        }
        
        if (results.length === 0) {
            console.log('所有编码都失败，使用默认UTF-8');
            return new TextDecoder('utf-8', { fatal: false }).decode(bytes);
        }
        
        results.sort((a, b) => {
            if (b.quality.score !== a.quality.score) {
                return b.quality.score - a.quality.score;
            }
            return b.quality.validChars - a.quality.validChars;
        });
        
        const bestResult = results[0];
        console.log('=== 编码检测结果 ===');
        console.log('最佳编码:', bestResult.encoding);
        console.log('质量评分:', bestResult.quality.score);
        console.log('前100个字符:', bestResult.text.substring(0, 100));
        
        return bestResult.text;
    }
    
    evaluateTextQuality(text, originalBytes, encodingLabel) {
        let validChars = 0;
        let invalidChars = 0;
        let controlChars = 0;
        let chineseChars = 0;
        let asciiChars = 0;
        
        for (let i = 0; i < text.length; i++) {
            const charCode = text.charCodeAt(i);
            
            if (charCode === 0xFFFD || charCode === 0xFFFE) {
                invalidChars++;
            } else if (charCode < 0x20 && charCode !== 0x09 && charCode !== 0x0A && charCode !== 0x0D) {
                controlChars++;
                invalidChars++;
            } else if (charCode >= 0x4E00 && charCode <= 0x9FFF) {
                chineseChars++;
                validChars++;
            } else if (charCode <= 0x7E) {
                asciiChars++;
                validChars++;
            } else {
                validChars++;
            }
        }
        
        const totalChars = text.length || 1;
        const validPercent = (validChars / totalChars) * 100;
        const invalidPercent = (invalidChars / totalChars) * 100;
        const controlPercent = (controlChars / totalChars) * 100;
        const chinesePercent = (chineseChars / totalChars) * 100;
        const asciiPercent = (asciiChars / totalChars) * 100;
        
        let score = 100;
        
        if (invalidPercent > 50) {
            score -= 80;
        } else if (invalidPercent > 30) {
            score -= 50;
        } else if (invalidPercent > 10) {
            score -= 20;
        } else if (invalidPercent > 0) {
            score -= 5;
        }
        
        if (controlPercent > 30) {
            score -= 60;
        } else if (controlPercent > 10) {
            score -= 30;
        } else if (controlPercent > 5) {
            score -= 10;
        }
        
        if (chinesePercent > 5) {
            score += 20;
        } else if (chinesePercent > 0) {
            score += 10;
        }
        
        if (encodingLabel === 'utf-8' && this.isValidUtf8(originalBytes)) {
            score += 30;
        }
        
        if (encodingLabel === 'gbk' && chinesePercent > 10) {
            score += 25;
        }
        
        if (encodingLabel === 'big5' && chinesePercent > 10) {
            score += 15;
        }
        
        return {
            score: Math.max(0, score),
            validChars: validPercent,
            invalidChars: invalidPercent,
            controlChars: controlPercent,
            chineseChars: chinesePercent,
            asciiChars: asciiPercent
        };
    }
    
    hasUtf8Bom(bytes) {
        return bytes.length >= 3 && 
               bytes[0] === 0xEF && 
               bytes[1] === 0xBB && 
               bytes[2] === 0xBF;
    }
    
    detectCsvEncoding(bytes) {
        const sampleSize = Math.min(bytes.length, 2048);
        const sampleBytes = bytes.slice(0, sampleSize);
        
        let gbkScore = 0;
        let utf8Score = 0;
        
        let i = 0;
        while (i < sampleBytes.length) {
            const b = sampleBytes[i];
            
            if (b <= 0x7F) {
                gbkScore++;
                utf8Score++;
                i++;
                continue;
            }
            
            if (b >= 0x81 && b <= 0xFE && i + 1 < sampleBytes.length) {
                const b2 = sampleBytes[i + 1];
                if ((b2 >= 0x40 && b2 <= 0x7E) || (b2 >= 0x80 && b2 <= 0xFE)) {
                    if (b >= 0x81 && b <= 0xA0) {
                        gbkScore += 3;
                    } else if (b >= 0xAA && b <= 0xFE) {
                        gbkScore += 3;
                    } else {
                        gbkScore += 2;
                    }
                    i += 2;
                    continue;
                }
            }
            
            if ((b & 0xE0) === 0xC0 && i + 1 < sampleBytes.length) {
                const b2 = sampleBytes[i + 1];
                if ((b2 & 0xC0) === 0x80) {
                    utf8Score += 2;
                    i += 2;
                    continue;
                }
            }
            
            if ((b & 0xF0) === 0xE0 && i + 2 < sampleBytes.length) {
                const b2 = sampleBytes[i + 1];
                const b3 = sampleBytes[i + 2];
                if ((b2 & 0xC0) === 0x80 && (b3 & 0xC0) === 0x80) {
                    if (b >= 0xE4 && b <= 0xE9) {
                        utf8Score += 4;
                    } else {
                        utf8Score += 3;
                    }
                    i += 3;
                    continue;
                }
            }
            
            if ((b & 0xF8) === 0xF0 && i + 3 < sampleBytes.length) {
                const b2 = sampleBytes[i + 1];
                const b3 = sampleBytes[i + 2];
                const b4 = sampleBytes[i + 3];
                if ((b2 & 0xC0) === 0x80 && (b3 & 0xC0) === 0x80 && (b4 & 0xC0) === 0x80) {
                    utf8Score += 4;
                    i += 4;
                    continue;
                }
            }
            
            i++;
        }
        
        console.log('CSV编码检测 - GBK评分:', gbkScore, ', UTF-8评分:', utf8Score);
        
        if (gbkScore > utf8Score + 10) {
            return 'gbk';
        } else if (utf8Score > gbkScore + 10) {
            return 'utf-8';
        }
        
        return null;
    }
    
    isValidUtf8(bytes) {
        let i = 0;
        while (i < bytes.length) {
            const b = bytes[i];
            
            if (b <= 0x7F) {
                i++;
                continue;
            }
            
            if ((b & 0xE0) === 0xC0) {
                if (i + 1 >= bytes.length) return false;
                const b2 = bytes[i + 1];
                if ((b2 & 0xC0) !== 0x80) return false;
                if ((b & 0x1F) === 0) return false;
                i += 2;
                continue;
            }
            
            if ((b & 0xF0) === 0xE0) {
                if (i + 2 >= bytes.length) return false;
                const b2 = bytes[i + 1];
                const b3 = bytes[i + 2];
                if ((b2 & 0xC0) !== 0x80 || (b3 & 0xC0) !== 0x80) return false;
                if ((b & 0x0F) === 0 && (b2 & 0x20) === 0) return false;
                i += 3;
                continue;
            }
            
            if ((b & 0xF8) === 0xF0) {
                if (i + 3 >= bytes.length) return false;
                const b2 = bytes[i + 1];
                const b3 = bytes[i + 2];
                const b4 = bytes[i + 3];
                if ((b2 & 0xC0) !== 0x80 || (b3 & 0xC0) !== 0x80 || (b4 & 0xC0) !== 0x80) return false;
                if ((b & 0x07) === 0 && (b2 & 0x30) === 0) return false;
                i += 4;
                continue;
            }
            
            return false;
        }
        return true;
    }
    
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
    
    textToCsv(text) {
        const lines = text.split(/\r?\n/);
        return lines.map(line => {
            if (line.includes(',') || line.includes('"') || line.includes('\n')) {
                return `"${line.replace(/"/g, '""')}"`;
            }
            return line;
        }).join('\n');
    }
    
    getConvertedFileName(originalName, targetFormat) {
        const nameParts = originalName.split('.');
        nameParts.pop();
        return nameParts.join('.') + '.' + targetFormat;
    }
    
    updateFileStatus(fileId, status) {
        const fileItem = this.files.find(f => f.id === fileId);
        if (fileItem) {
            fileItem.status = status;
            this.updateUI();
        }
    }
    
    showProgressModal() {
        this.elements.progressModal.style.display = 'flex';
    }
    
    hideProgressModal() {
        this.elements.progressModal.style.display = 'none';
    }
    
    resetProgress() {
        const { progressFill, progressText, progressDetails } = this.elements;
        progressFill.style.width = '0%';
        progressText.textContent = '0%';
        progressDetails.innerHTML = '';
        
        for (const fileItem of this.files) {
            this.updateProgressDetail(fileItem.id, fileItem.name, 'pending');
        }
    }
    
    updateProgress(percent) {
        const { progressFill, progressText } = this.elements;
        progressFill.style.width = percent + '%';
        progressText.textContent = Math.round(percent) + '%';
    }
    
    updateProgressDetail(fileId, fileName, status) {
        const { progressDetails } = this.elements;
        
        let detailItem = progressDetails.querySelector(`[data-file-id="${fileId}"]`);
        
        if (!detailItem) {
            detailItem = document.createElement('div');
            detailItem.className = 'progress-item';
            detailItem.dataset.fileId = fileId;
            detailItem.innerHTML = `
                <span class="progress-item-name">${fileName}</span>
                <span class="progress-item-status ${status}">${this.getStatusText(status)}</span>
            `;
            progressDetails.appendChild(detailItem);
        } else {
            const statusSpan = detailItem.querySelector('.progress-item-status');
            statusSpan.className = `progress-item-status ${status}`;
            statusSpan.textContent = this.getStatusText(status);
        }
    }
    
    getStatusText(status) {
        switch (status) {
            case 'pending':
                return '等待中';
            case 'converting':
                return '转换中...';
            case 'completed':
                return '已完成';
            case 'error':
                return '错误';
            default:
                return status;
        }
    }
    
    downloadFile(fileId) {
        const fileItem = this.files.find(f => f.id === fileId);
        
        if (!fileItem || !fileItem.convertedBlob) {
            alert('文件尚未转换或转换失败');
            return;
        }
        
        const url = URL.createObjectURL(fileItem.convertedBlob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileItem.convertedName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new FileConverter();
});