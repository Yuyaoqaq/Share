export function policy(_self) {
  return new Promise((resolve, reject) => {
    //请求服务端签名
    _self.$http.get(_self.$baseURL + '/oss/policy', {}).then((data) => {
      resolve(data);
    });
  })
}