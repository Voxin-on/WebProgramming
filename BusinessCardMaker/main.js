const forms = document.querySelectorAll('.form');

function applyTextSettings(form, controlName, cardElement) {
    const alignButton = form.querySelector('[data-control="' + controlName + '"][data-type="align"] .is-active');
    const sizeButton = form.querySelector('[data-control="' + controlName + '"][data-type="size"] .is-active');
    const colorButton = form.querySelector('[data-control="' + controlName + '"][data-type="color"] .is-active');

    if (alignButton) {
        cardElement.style.textAlign = alignButton.getAttribute('data-align');
    }

    if (sizeButton) {
        cardElement.style.fontSize = sizeButton.getAttribute('data-size') + 'px';
    }

    if (colorButton) {
        cardElement.style.color = colorButton.getAttribute('data-color');
    }
}

forms.forEach(function (form, formIndex) {
    if (formIndex > 0) {
        form.querySelectorAll('[id]').forEach(function (element) {
            const oldId = element.id;
            element.id = oldId + '-' + formIndex;

            form.querySelectorAll('label[for="' + oldId + '"]').forEach(function (label) {
                label.setAttribute('for', element.id);
            });
        });
    }

    const workspace = form.closest('.workspace');
    const card = workspace.querySelector('.b-card');
    const addPhoneButton = form.querySelector('.form__button-add');
    const addPhoneBlock = addPhoneButton.parentElement;
    const phoneField = addPhoneButton.closest('.form__field');

    addPhoneButton.addEventListener('click', function () {
        if (phoneField.querySelectorAll('[name="phone"]').length >= 2) {
            return;
        }

        const row = document.createElement('div');
        row.className = 'form__row-group';

        const input = document.createElement('input');
        input.type = 'text';
        input.className = 'form__control';
        input.name = 'phone';
        input.setAttribute('aria-label', 'Телефон');

        const removeButton = document.createElement('button');
        removeButton.type = 'button';
        removeButton.className = 'form__button-remove';
        removeButton.setAttribute('aria-label', 'Удалить номер телефона');

        row.appendChild(input);
        row.appendChild(removeButton);
        phoneField.insertBefore(row, addPhoneBlock);
        addPhoneBlock.style.display = 'none';
        input.focus();
    });

    phoneField.addEventListener('click', function (event) {
        const removeButton = event.target.closest('.form__button-remove');

        if (removeButton) {
            removeButton.closest('.form__row-group').remove();
            addPhoneBlock.style.display = '';
        }
    });

    form.addEventListener('click', function (event) {
        const button = event.target.closest('button');

        if (!button) {
            return;
        }

        const isToolButton = button.hasAttribute('data-align') ||
            button.hasAttribute('data-size') ||
            button.hasAttribute('data-color');

        if (!isToolButton) {
            return;
        }

        const group = button.parentElement;

        group.querySelectorAll('.is-active').forEach(function (activeButton) {
            activeButton.classList.remove('is-active');
        });

        button.classList.add('is-active');
    });

    form.addEventListener('submit', function (event) {
        event.preventDefault();

        card.querySelector('.b-card__organization').textContent = form.elements['organization'].value;
        card.querySelector('.b-card__fio').textContent = form.elements['fio'].value;
        card.querySelector('.b-card__position').textContent = form.elements['position'].value;

        applyTextSettings(form, 'fio', card.querySelector('.b-card__fio'));
        applyTextSettings(form, 'position', card.querySelector('.b-card__position'));

        const phoneValues = [];

        form.querySelectorAll('[name="phone"]').forEach(function (input) {
            if (input.value.trim() !== '') {
                phoneValues.push(input.value);
            }
        });

        card.querySelector('.b-card__phone').textContent = phoneValues.join('\n');

        card.querySelector('.b-card__email').textContent =
            form.elements['show_email'].checked ? form.elements['email'].value : '';

        card.querySelector('.b-card__address').textContent =
            form.elements['show_address'].checked ? form.elements['address'].value : '';
    });
});
