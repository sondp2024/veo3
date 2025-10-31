import React from 'react';
import { useProjectStore } from '../store/projectStore';
import { GENRES, STYLES, COLOR_GRADINGS, LANGUAGES } from '../constants';
import Button from './Button';

const ProjectSetupTab = () => {
    const { project, setProjectDetails, resetProject } = useProjectStore();

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setProjectDetails({ [e.target.name]: e.target.value });
    };

    const handleReset = () => {
        if (window.confirm("Bạn có chắc chắn muốn đặt lại toàn bộ dự án không? Mọi thay đổi sẽ bị mất.")) {
            resetProject();
        }
    };

    return (
        <div className="space-y-8 text-gray-300">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-white">Thiết lập Dự án</h2>
                <Button onClick={handleReset} variant="danger" size="small">
                    Đặt lại Dự án
                </Button>
            </div>

            <div className="p-6 bg-gray-800 rounded-lg space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label htmlFor="title" className="block text-sm font-medium text-gray-400 mb-1">Tiêu đề Phim</label>
                        <input
                            type="text"
                            id="title"
                            name="title"
                            value={project.title}
                            onChange={handleChange}
                            className="w-full bg-gray-700 border-gray-600 rounded-md text-white focus:ring-purple-500 focus:border-purple-500"
                        />
                    </div>
                    <div>
                        <label htmlFor="language" className="block text-sm font-medium text-gray-400 mb-1">Ngôn ngữ</label>
                        <select
                            id="language"
                            name="language"
                            value={project.language}
                            onChange={handleChange}
                            className="w-full bg-gray-700 border-gray-600 rounded-md text-white focus:ring-purple-500 focus:border-purple-500"
                        >
                            {LANGUAGES.map(lang => <option key={lang} value={lang}>{lang}</option>)}
                        </select>
                    </div>
                </div>

                <div>
                    <label htmlFor="description" className="block text-sm font-medium text-gray-400 mb-1">Mô tả / Tóm tắt</label>
                    <textarea
                        id="description"
                        name="description"
                        value={project.description}
                        onChange={handleChange}
                        rows={4}
                        className="w-full bg-gray-700 border-gray-600 rounded-md text-white focus:ring-purple-500 focus:border-purple-500"
                        placeholder="Một bộ phim ngắn về..."
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                        <label htmlFor="genre" className="block text-sm font-medium text-gray-400 mb-1">Thể loại</label>
                        <select id="genre" name="genre" value={project.genre} onChange={handleChange} className="w-full bg-gray-700 border-gray-600 rounded-md text-white focus:ring-purple-500 focus:border-purple-500">
                            {GENRES.map(g => <option key={g} value={g}>{g}</option>)}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="style" className="block text-sm font-medium text-gray-400 mb-1">Phong cách Hình ảnh</label>
                        <select id="style" name="style" value={project.style} onChange={handleChange} className="w-full bg-gray-700 border-gray-600 rounded-md text-white focus:ring-purple-500 focus:border-purple-500">
                           {STYLES.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="colorGrading" className="block text-sm font-medium text-gray-400 mb-1">Chỉnh màu</label>
                        <select id="colorGrading" name="colorGrading" value={project.colorGrading} onChange={handleChange} className="w-full bg-gray-700 border-gray-600 rounded-md text-white focus:ring-purple-500 focus:border-purple-500">
                            {COLOR_GRADINGS.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                    </div>
                </div>
            </div>
             <div className="text-center text-gray-500 text-sm">
                <p>Mẹo: Sau khi thiết lập, hãy chuyển đến tab 'Kịch bản' để AI tạo ra các cảnh phim cho bạn.</p>
            </div>
        </div>
    );
};

export default ProjectSetupTab;
