// A cached session and an acknowledged copy of the current progress are distinct.
export function cloudBadge(cloud) {
  if (!cloud.active()) {
    if (cloud.status === 'Проверяем сохранение…')
      return ['check', 'Проверяем вход…', 'Загружаем профиль'];
    if (cloud.status === 'Войди снова')
      return ['expired', 'Вход истёк', 'Войди снова для сохранения'];
    if (cloud.status === 'Нет доступа к памяти устройства')
      return ['offline', 'Вход не проверен', cloud.status];
    return ['guest', 'Гость', 'Прогресс только на устройстве'];
  }
  const who = cloud.account.telegram ? 'Авторизован · Telegram' : 'Авторизован';
  if (cloud.joining) return ['joining', who, 'Заполни профиль для сохранения'];
  if (cloud.status === 'На устройстве · повторим позже')
    return ['offline', cloud.verifiedAt ? who : 'Вход не проверен', 'Облако недоступно · повторим позже'];
  if (!cloud.verifiedAt) return ['check', 'Проверяем вход…', 'Ждём ответ облака'];
  if (cloud.status === 'Сохранено в облаке' && cloud.account.rev > 0 && !cloud.deferred)
    return ['saved', who, cloud.status];
  return ['sync', who, cloud.deferred ? 'Обновим в главном меню' : 'Синхронизация…'];
}
