import { useState } from 'react';
import { ThemeService, presetThemes, type ThemeColors } from '../features/theme/themeService';

export default function ThemeCustomizer() {
    const [colors, setColors] = useState<ThemeColors>(ThemeService.getCurrentTheme());

    const handleColorChange = (key: keyof ThemeColors, value: string) => {
        const newColors = { ...colors, [key]: value };
        setColors(newColors);
        ThemeService.applyTheme(newColors);
    };

    const applyPreset = (preset: ThemeColors) => {
        setColors(preset);
        ThemeService.applyTheme(preset);
    };

    return (
        <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-2xl font-semibold text-gray-800 mb-6">Personalización de Colores</h2>

            {/* Preset Themes */}
            <div className="mb-6">
                <h3 className="text-sm font-medium text-gray-700 mb-3">Temas Predefinidos</h3>
                <div className="grid grid-cols-2 gap-2">
                    {presetThemes.map((theme) => (
                        <button
                            key={theme.name}
                            onClick={() => applyPreset(theme.colors)}
                            className="p-3 border rounded-lg hover:border-blue-500 transition text-left"
                            style={{
                                background: `linear-gradient(135deg, ${theme.colors.background} 0%, ${theme.colors.primary} 100%)`
                            }}
                        >
                            <div className="text-sm font-medium" style={{ color: theme.colors.text }}>
                                {theme.name}
                            </div>
                        </button>
                    ))}
                </div>
            </div>

            {/* Custom Colors */}
            <div className="space-y-4">
                <h3 className="text-sm font-medium text-gray-700 mb-3">Colores Personalizados</h3>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Color de Fondo
                        </label>
                        <div className="flex items-center gap-2">
                            <input
                                type="color"
                                value={colors.background}
                                onChange={(e) => handleColorChange('background', e.target.value)}
                                className="h-10 w-20 rounded border border-gray-300 cursor-pointer"
                            />
                            <input
                                type="text"
                                value={colors.background}
                                onChange={(e) => handleColorChange('background', e.target.value)}
                                className="flex-1 px-3 py-2 border border-gray-300 rounded text-gray-900 text-sm"
                                placeholder="#ffffff"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Color de Texto
                        </label>
                        <div className="flex items-center gap-2">
                            <input
                                type="color"
                                value={colors.text}
                                onChange={(e) => handleColorChange('text', e.target.value)}
                                className="h-10 w-20 rounded border border-gray-300 cursor-pointer"
                            />
                            <input
                                type="text"
                                value={colors.text}
                                onChange={(e) => handleColorChange('text', e.target.value)}
                                className="flex-1 px-3 py-2 border border-gray-300 rounded text-gray-900 text-sm"
                                placeholder="#1f2937"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Color Primario (Botones)
                        </label>
                        <div className="flex items-center gap-2">
                            <input
                                type="color"
                                value={colors.primary}
                                onChange={(e) => handleColorChange('primary', e.target.value)}
                                className="h-10 w-20 rounded border border-gray-300 cursor-pointer"
                            />
                            <input
                                type="text"
                                value={colors.primary}
                                onChange={(e) => handleColorChange('primary', e.target.value)}
                                className="flex-1 px-3 py-2 border border-gray-300 rounded text-gray-900 text-sm"
                                placeholder="#3b82f6"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Color Secundario
                        </label>
                        <div className="flex items-center gap-2">
                            <input
                                type="color"
                                value={colors.secondary}
                                onChange={(e) => handleColorChange('secondary', e.target.value)}
                                className="h-10 w-20 rounded border border-gray-300 cursor-pointer"
                            />
                            <input
                                type="text"
                                value={colors.secondary}
                                onChange={(e) => handleColorChange('secondary', e.target.value)}
                                className="flex-1 px-3 py-2 border border-gray-300 rounded text-gray-900 text-sm"
                                placeholder="#6b7280"
                            />
                        </div>
                    </div>
                </div>

                {/* Preview */}
                <div className="mt-6 p-4 rounded-lg border" style={{
                    backgroundColor: colors.background,
                    color: colors.text
                }}>
                    <h4 className="font-semibold mb-2">Vista Previa</h4>
                    <p className="text-sm mb-3">Este es un ejemplo de cómo se verá el texto en tu aplicación.</p>
                    <div className="flex gap-2">
                        <button
                            className="px-4 py-2 rounded text-white text-sm"
                            style={{ backgroundColor: colors.primary }}
                        >
                            Botón Primario
                        </button>
                        <button
                            className="px-4 py-2 rounded text-white text-sm"
                            style={{ backgroundColor: colors.secondary }}
                        >
                            Botón Secundario
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
