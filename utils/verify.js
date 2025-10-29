function VerifyPhone(phone) {
  const regex = /^1[3-9]\d{9}$/
  return regex.test(phone)
}

module.exports = {
  VerifyPhone,
}