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
                input: ['txt', 'json', 'csv', 'xml', 'html', 'css', 'js', 'md', 'log', 'ini', 'conf', 'yaml', 'yml'],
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
        const fileType = fileItem.type;
        
        if (!fileItem.isConvertible) {
            throw new Error(`当前暂不支持 ${fileItem.extension.toUpperCase()} 格式的直接转换。\n\n提示：\n- 图像格式（JPG/PNG/GIF/WEBP等）：支持相互转换\n- 文档格式（TXT/JSON/CSV/XML/HTML等）：支持相互转换\n\n复杂格式如PDF、DOCX、XLSX等需要专业的处理库，建议：\n1. 使用专业转换软件\n2. 或考虑添加后端服务来处理这些格式`);
        }
        
        if (fileType === 'image') {
            return this.convertImage(file, targetFormat, quality);
        } else if (fileType === 'document' || fileType === 'code') {
            return this.convertDocument(file, targetFormat);
        }
        
        throw new Error('不支持的文件类型');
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
            
            reader.onload = (e) => {
                try {
                    let content = e.target.result;
                    let mimeType = 'text/plain';
                    
                    switch (targetFormat.toLowerCase()) {
                        case 'json':
                            mimeType = 'application/json';
                            try {
                                const parsed = JSON.parse(content);
                                content = JSON.stringify(parsed, null, 2);
                            } catch {
                                content = JSON.stringify({ text: content }, null, 2);
                            }
                            break;
                        case 'html':
                            mimeType = 'text/html';
                            content = `<!DOCTYPE html>\n<html>\n<head>\n    <meta charset="UTF-8">\n    <title>Document</title>\n</head>\n<body>\n    <pre>${this.escapeHtml(content)}</pre>\n</body>\n</html>`;
                            break;
                        case 'xml':
                            mimeType = 'application/xml';
                            content = `<?xml version="1.0" encoding="UTF-8"?>\n<document>\n    <content><![CDATA[${content}]]></content>\n</document>`;
                            break;
                        case 'csv':
                            mimeType = 'text/csv';
                            content = this.textToCsv(content);
                            break;
                        default:
                            mimeType = 'text/plain';
                    }
                    
                    const blob = new Blob([content], { type: mimeType });
                    resolve({ blob, mimeType });
                    
                } catch (error) {
                    reject(error);
                }
            };
            
            reader.onerror = () => {
                reject(new Error('文件读取失败'));
            };
            
            reader.readAsText(file);
        });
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