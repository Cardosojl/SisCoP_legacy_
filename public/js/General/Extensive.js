
class Extensive {

    static #units = [
        'zero', 'um', 'dois', 'três', 'quatro',
        'cinco', 'seis', 'sete', 'oito', 'nove'
    ];

    static #teens = [
        'dez', 'onze', 'doze', 'treze', 'quatorze',
        'quinze', 'dezesseis', 'dezessete',
        'dezoito', 'dezenove'
    ];

    static #tens = [
        '', '', 'vinte', 'trinta', 'quarenta',
        'cinquenta', 'sessenta', 'setenta',
        'oitenta', 'noventa'
    ];

    static #hundreds = [
        'cento', 'cento', 'duzentos', 'trezentos',
        'quatrocentos', 'quinhentos', 'seiscentos',
        'setecentos', 'oitocentos', 'novecentos'
    ];

    static #scales = [
        { singular: '', plural: '' },
        { singular: 'mil', plural: 'mil' },
        { singular: 'milhão', plural: 'milhões' },
        { singular: 'bilhão', plural: 'bilhões' },
        { singular: 'trilhão', plural: 'trilhões' }
    ];

    static convertGroup(value) {

        if (value === 0) return 'zero';

        const hundred = Math.floor(value / 100);
        const ten = Math.floor((value % 100) / 10);
        const unit = value % 10;

        let result = '';

        if (value === 100) {
            return 'cem';
        }

        if (hundred > 0) {
            result += this.#hundreds[hundred];

            if (value % 100 > 0) {
                result += ' e ';
            }
        }

        if (ten === 1) {
            result += this.#teens[unit];

        } else {

            if (ten > 1) {
                result += this.#tens[ten];

                if (unit > 0) {
                    result += ' e ';
                }
            }

            if (unit > 0) {
                result += this.#units[unit];
            }
        }

        return result;
    }

    static convertInteger(value) {

        if (!Number.isSafeInteger(value) || value < 0) {
            throw new Error('O valor deve ser um inteiro positivo seguro.');
        }

        if (value === 0) return 'zero';

        const groups = [];

        while (value > 0) {
            groups.push(value % 1000);
            value = Math.floor(value / 1000);
        }

        if (groups.length > this.#scales.length) {
            throw new Error('Valor acima do limite de trilhões.');
        }

        const parts = [];

        for (let i = groups.length - 1; i >= 0; i--) {

            const group = groups[i];

            if (group === 0) continue;

            let text = this.convertGroup(group);

            if (i === 1) {
                text = group === 1
                    ? 'mil'
                    : `${text} mil`;

            } else if (i > 1) {

                const scale = this.#scales[i];

                text += ` ${group === 1
                    ? scale.singular
                    : scale.plural}`;
            }

            parts.push({
                value: group,
                text
            });
        }

        let result = '';

        for (let i = 0; i < parts.length; i++) {

            if (i > 0) {

                const current = parts[i].value;
                const isLast = i === parts.length - 1;

                if (isLast && (current < 100 || current % 100 === 0)) {
                    result += ' e ';
                } else {
                    result += ', ';
                }
            }

            result += parts[i].text;
        }

        return result;
    }

    static convertValue(value) {

        if (typeof value !== 'string' && typeof value !== 'number') {
            throw new Error('O valor deve ser uma string ou número.');
        }

        let normalized = String(value).trim();

        if (!normalized) {
            throw new Error('O valor não pode estar vazio.');
        }

        normalized = normalized.replace(',', '.');

        if (!/^\d+(\.\d{1,2})?$/.test(normalized)) {
            throw new Error('Formato monetário inválido.');
        }

        const [integerPart, decimalPart = '00'] = normalized.split('.');

        const integerValue = Number(integerPart);
        const centsValue = Number(decimalPart.padEnd(2, '0'));

        if (!Number.isSafeInteger(integerValue)) {
            throw new Error('Valor monetário acima do limite permitido.');
        }

        if (centsValue > 99) {
            throw new Error('Centavos inválidos.');
        }

        const result = [];

        // Conversão dos reais
        if (integerValue > 0) {

            result.push(this.convertInteger(integerValue));

            result.push(
                integerValue === 1 ? 'real' : 'reais'
            );

        } else if (centsValue === 0) {

            return 'zero reais';
        }

        // Conversão dos centavos
        if (centsValue > 0) {

            if (integerValue > 0) {
                result.push('e');
            }

            result.push(this.convertGroup(centsValue));

            result.push(
                centsValue === 1 ? 'centavo' : 'centavos'
            );
        }

        return result.join(' ');
    }
}

module.exports = Extensive