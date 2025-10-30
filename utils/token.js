class JWTPayload {
  /**
   * encoded JSONWebToken
   * https://atlassc.net/2019/01/09/decode-jwt-payload-in-wechat-miniprogram/
   */
  constructor(token) {
    this.payload = this.decodePayload(token);
  }

  /**
   * 解token
   * token JSONWebToken
   * return payload object
   */
  decodePayload(token) {
    try {
      let payloadEncoded = token.split('.')[1];
      let buffer = wx.base64ToArrayBuffer(payloadEncoded);
      let payloadDecoded = String.fromCharCode.apply(null, new Uint8Array(buffer));
      return JSON.parse(payloadDecoded)
    } catch (err) {
      return err
    }
  }

  /**
   * 验证是否有效
   * return boolean
   */
  isValid() {
    try {
      if (this.payload && this.payload.exp) {
        let timestamp = Date.parse(new Date());
        timestamp = timestamp / 1000;
        return this.payload.exp > timestamp;
      }
    } catch (err) {
      return err
    }
    return false;
  }
}

module.exports = {
  JWTPayload,
}