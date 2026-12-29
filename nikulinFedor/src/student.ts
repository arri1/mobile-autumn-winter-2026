export const student = {
  name: 'Никулин Фёдор Иванович',
  initials: 'ФН',
  lastName: 'Никулин',
  group: 'ИВТ-23-2',
};

export const authorPrefix = `${student.lastName}: `;

export function isMine({ title }: { title: string }) {
  return title.trimStart().toLocaleLowerCase('ru-RU').startsWith(authorPrefix.trimEnd().toLocaleLowerCase('ru-RU'));
}
