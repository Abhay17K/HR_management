import { useState, useEffect } from 'react';
import { legalAPI } from '../services/api';

const Legal = () => {
    const [documents, setDocuments] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({
        title: '',
        document_type: 'Contract',
        file_path: '',
        uploaded_by: '',
        description: '',
        expiry_date: '',
    });

    useEffect(() => {
        loadDocuments();
    }, []);

    const loadDocuments = async () => {
        try {
            const response = await legalAPI.getAll();
            setDocuments(response.data);
        } catch (error) {
            console.error('Error loading documents:', error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await legalAPI.create({
                ...formData,
                expiry_date: formData.expiry_date || null,
            });
            setShowForm(false);
            setFormData({
                title: '',
                document_type: 'Contract',
                file_path: '',
                uploaded_by: '',
                description: '',
                expiry_date: '',
            });
            loadDocuments();
            alert('Document uploaded successfully!');
        } catch (error) {
            alert('Failed to upload document');
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this document?')) {
            try {
                await legalAPI.delete(id);
                loadDocuments();
                alert('Document deleted successfully!');
            } catch (error) {
                alert('Failed to delete document');
            }
        }
    };

    return (
        <div className="page-container">
            <div className="page-content fade-in">
                <div className="page-header">
                    <div className="flex justify-between items-center">
                        <div>
                            <h1 className="page-title">Legal Documents</h1>
                            <p className="page-subtitle">Manage compliance documents and legal files</p>
                        </div>
                        <button
                            onClick={() => setShowForm(!showForm)}
                            className={showForm ? 'btn-secondary' : 'btn-primary'}
                        >
                            {showForm ? '✕ Cancel' : '+ Upload Document'}
                        </button>
                    </div>
                </div>

                {showForm && (
                    <div className="card mb-6">
                        <div className="card-header">
                            <h2 className="text-lg font-semibold text-gray-900">Upload Legal Document</h2>
                        </div>
                        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="input-label">Document Title</label>
                                <input
                                    type="text"
                                    className="input-field"
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    required
                                />
                            </div>
                            <div>
                                <label className="input-label">Document Type</label>
                                <select
                                    className="input-field"
                                    value={formData.document_type}
                                    onChange={(e) => setFormData({ ...formData, document_type: e.target.value })}
                                >
                                    <option value="Contract">Contract</option>
                                    <option value="Policy">Policy</option>
                                    <option value="Compliance">Compliance</option>
                                </select>
                            </div>
                            <div>
                                <label className="input-label">File Path/URL</label>
                                <input
                                    type="text"
                                    className="input-field"
                                    value={formData.file_path}
                                    onChange={(e) => setFormData({ ...formData, file_path: e.target.value })}
                                    required
                                />
                            </div>
                            <div>
                                <label className="input-label">Uploaded By</label>
                                <input
                                    type="text"
                                    className="input-field"
                                    value={formData.uploaded_by}
                                    onChange={(e) => setFormData({ ...formData, uploaded_by: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="md:col-span-2">
                                <label className="input-label">Description</label>
                                <textarea
                                    className="input-field"
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    rows="3"
                                />
                            </div>
                            <div>
                                <label className="input-label">Expiry Date (Optional)</label>
                                <input
                                    type="date"
                                    className="input-field"
                                    value={formData.expiry_date}
                                    onChange={(e) => setFormData({ ...formData, expiry_date: e.target.value })}
                                />
                            </div>
                            <div className="md:col-span-2">
                                <button type="submit" className="btn-primary w-full">
                                    Upload Document
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Documents Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {documents.map((doc) => (
                        <div key={doc.id} className="card hover:shadow-lg transition-shadow">
                            <div className="flex items-start justify-between mb-4">
                                <div className="flex items-center space-x-3">
                                    <div className="text-4xl">📄</div>
                                    <div>
                                        <h3 className="font-semibold text-gray-900">{doc.title}</h3>
                                        <span className="badge badge-info text-xs">{doc.document_type}</span>
                                    </div>
                                </div>
                            </div>

                            <p className="text-gray-600 text-sm mb-4">
                                {doc.description || 'No description provided'}
                            </p>

                            <div className="space-y-1 text-sm text-gray-600 mb-4">
                                <p><strong>Uploaded by:</strong> {doc.uploaded_by}</p>
                                <p><strong>Upload date:</strong> {new Date(doc.upload_date).toLocaleDateString()}</p>
                                {doc.expiry_date && (
                                    <p><strong>Expiry:</strong> {new Date(doc.expiry_date).toLocaleDateString()}</p>
                                )}
                            </div>

                            <div className="flex gap-2">
                                <button className="btn-primary flex-1 text-sm">
                                    View
                                </button>
                                <button
                                    onClick={() => handleDelete(doc.id)}
                                    className="btn-danger flex-1 text-sm"
                                >
                                    Delete
                                </button>
                            </div>
                        </div>
                    ))}
                </div>

                {documents.length === 0 && (
                    <div className="card text-center py-12">
                        <p className="text-gray-500 text-lg">No legal documents uploaded yet</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Legal;
