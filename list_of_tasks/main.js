const taskList = document.querySelector('.task-list__items');
const createButton = document.querySelector('.task-list__header .button');
const card = document.querySelector('.task-card');
const form = document.querySelector('.task-card__form');
const titleInput = card.querySelector('.task-card__input');
const descriptionInput = card.querySelector('.task-card__textarea');
const priorityInput = card.querySelector('.priority-checkbox__input');
const cancelButton = card.querySelector('.button_secondary');

let editingTask = null;

function openCard(task = null) {
    editingTask = task;
    form.reset();

    if (task) {
        titleInput.value = task.querySelector('.task-item__text').textContent;
        descriptionInput.value = task.dataset.description || '';
        priorityInput.checked = task.dataset.priority === 'high';
    }

    card.hidden = false;
    titleInput.focus({ preventScroll: true });
}

function closeCard() {
    editingTask = null;
    card.hidden = true;
    form.reset();
}

function createTask(title, description, isHighPriority) {
    const task = document.createElement('div');
    task.className = 'task-item';
    task.dataset.description = description;
    task.dataset.priority = isHighPriority ? 'high' : 'normal';

    const info = document.createElement('label');
    info.className = 'task-item__info';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.name = 'isDone';
    checkbox.className = 'task-item__checkbox';

    const icon = document.createElement('span');
    icon.className = 'task-item__icon';
    icon.hidden = !isHighPriority;

    const text = document.createElement('span');
    text.className = 'task-item__text';
    text.textContent = title;

    const controls = document.createElement('div');
    controls.className = 'task-item__controls';

    const editButton = document.createElement('button');
    editButton.type = 'button';
    editButton.className = 'task-item__btn task-item__btn_edit';
    editButton.setAttribute('aria-label', 'Редактировать');

    const removeButton = document.createElement('button');
    removeButton.type = 'button';
    removeButton.className = 'task-item__btn task-item__btn_remove';
    removeButton.setAttribute('aria-label', 'Удалить');

    info.append(checkbox, icon, text);
    controls.append(editButton, removeButton);
    task.append(info, controls);

    return task;
}

function updateTask(task, title, description, isHighPriority) {
    task.querySelector('.task-item__text').textContent = title;
    task.dataset.description = description;
    task.dataset.priority = isHighPriority ? 'high' : 'normal';
    task.querySelector('.task-item__icon').hidden = !isHighPriority;
}

createButton.addEventListener('click', () => {
    openCard();
});

taskList.addEventListener('click', (event) => {
    const editButton = event.target.closest('.task-item__btn_edit');
    const removeButton = event.target.closest('.task-item__btn_remove');

    if (editButton) {
        openCard(editButton.closest('.task-item'));
    }

    if (removeButton) {
        const task = removeButton.closest('.task-item');

        if (task === editingTask) {
            closeCard();
        }

        task.remove();
    }
});

form.addEventListener('submit', (event) => {
    event.preventDefault();

    const title = titleInput.value.trim();

    if (!title) {
        titleInput.focus();
        return;
    }

    const description = descriptionInput.value.trim();
    const isHighPriority = priorityInput.checked;

    if (editingTask) {
        updateTask(editingTask, title, description, isHighPriority);
    } else {
        taskList.append(createTask(title, description, isHighPriority));
    }

    closeCard();
});

cancelButton.addEventListener('click', closeCard);

taskList.querySelectorAll('.task-item').forEach((task) => {
    task.dataset.description = task.dataset.description || '';
    task.dataset.priority = task.querySelector('.task-item__icon') ? 'high' : 'normal';
});
