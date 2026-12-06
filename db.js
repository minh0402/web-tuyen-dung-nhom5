const SUPABASE_URL = 'https://xmxlslecersjahbqafem.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_Egl8j7grBTf3JuEttYQEgg_Zn_fWI7f';

const isConfigured = !SUPABASE_URL.includes('YOUR_PROJECT_ID') && window.supabase;
const sb = isConfigured ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;

// Hiển thị trạng thái kết nối CSDL trên thanh tiêu đề
(function initBadge() {
  const brand = document.querySelector('.top .brand');
  if (brand) {
    const b = document.createElement('span');
    b.id = 'db-status';
    b.style.cssText = 'margin-left:10px;font-size:12px;font-weight:600;padding:2px 8px;border-radius:99px;background:var(--bg);border:1px solid var(--ln)';
    b.textContent = isConfigured ? '⏳ Đang tải CSDL...' : '🟡 Chưa gắn API Key (Dữ liệu tạm)';
    brand.querySelector('small').appendChild(b);
  }
})();

// Tải toàn bộ dữ liệu từ PostgreSQL đồng bộ vào giao diện
async function loadFromDB() {
  if (!sb) return;
  try {
    const [u, rq, jb, ap, iv, ev, ntRes, nv, lg] = await Promise.all([
      sb.from('nguoi_dung').select('*').order('ma_nguoi_dung'),
      sb.from('yeu_cau_tuyen_dung').select('*').order('ma_yeu_cau'),
      sb.from('tin_tuyen_dung').select('*').order('ma_tin'),
      sb.from('ho_so_ung_tuyen').select('*').order('ma_ho_so'),
      sb.from('lich_phong_van').select('*').order('ma_lich'),
      sb.from('danh_gia_phong_van').select('*').order('ma_danh_gia'),
      sb.from('thong_bao').select('*').order('ma_thong_bao', { ascending: false }),
      sb.from('nhan_vien').select('*').order('ma_nhan_vien'),
      sb.from('nhat_ky_he_thong').select('*').order('ma_log', { ascending: false }).limit(60)
    ]);

    if (u.error) throw u.error;

    s.users = u.data.map(r => ({
      id: r.ma_nguoi_dung, n: r.ho_ten, e: r.email, p: r.mat_khau,
      r: r.vai_tro, d: r.phong_ban || '', t: r.so_dien_thoai || '',
      addr: r.dia_chi || '', l: r.bi_khoa ? 1 : 0, cvs: r.danh_sach_cv || []
    }));

    s.reqs = rq.data.map(r => ({
      id: r.ma_yeu_cau, by: r.nguoi_de_xuat, pos: r.vi_tri, qty: r.so_luong,
      sal: r.muc_luong_de_xuat || '', reason: r.ly_do, desc: r.mo_ta || '',
      skill: r.ky_nang || '', edu: r.trinh_do || '', exp: r.kinh_nghiem || '',
      st: r.trang_thai, rj: r.ly_do_tu_choi || '', date: r.ngay_gui, ap: r.nguoi_duyet
    }));

    s.jobs = jb.data.map(r => ({
      id: r.ma_tin, req: r.ma_yeu_cau, title: r.tieu_de, desc: r.mo_ta_cong_viec,
      need: r.yeu_cau, perks: r.quyen_loi || '', loc: r.dia_diem || '',
      type: r.hinh_thuc || 'Toàn thời gian', sal: r.muc_luong || '',
      smax: r.luong_toi_da || 0, due: r.han_nop, quota: r.so_luong || 1,
      st: r.trang_thai, by: r.nguoi_dang
    }));

    s.apps = ap.data.map(r => ({
      id: r.ma_ho_so, job: r.ma_tin, uv: r.ma_ung_vien, name: r.ho_ten,
      email: r.email, phone: r.so_dien_thoai || '', cv: r.file_cv,
      sal: r.muc_luong_mong_muon || '', start: r.ngay_nhan_viec || '',
      edu: r.hoc_van || '', exp: r.kinh_nghiem || '', lang: r.ngoai_ngu || '',
      st: r.trang_thai, date: r.ngay_nop, offer: r.thong_tin_offer || null,
      offerAt: r.ngay_offer || null, docs: r.giay_to || null,
      emp: r.da_tao_nhan_vien ? 1 : 0
    }));

    s.ivs = iv.data.map(r => ({
      id: r.ma_lich, app: r.ma_ho_so, round: r.vong_pv, pv: r.nguoi_pv,
      time: r.thoi_gian, form: r.hinh_thuc, place: r.dia_diem || '',
      st: r.trang_thai, why: r.ghi_chu || ''
    }));

    s.evals = ev.data.map(r => ({
      id: r.ma_danh_gia, iv: r.ma_lich, by: r.nguoi_danh_gia,
      sc: r.diem_chi_tiet || [3, 3, 3, 3], avg: Number(r.diem_so),
      cmt: r.nhan_xet || '', res: r.ket_qua_de_xuat
    }));

    s.notis = ntRes.data.map(r => ({
      id: r.ma_thong_bao, to: r.ma_nguoi_nhan, x: r.noi_dung,
      t: r.ngay_tao, rd: r.da_doc ? 1 : 0
    }));

    s.emps = nv.data.map(r => ({
      id: r.ma_nhan_vien, n: r.ho_ten, p: r.vi_tri, d: r.phong_ban, s: r.ngay_vao_lam
    }));

    s.logs = lg.data.map(r => ({
      t: r.thoi_gian, w: r.nguoi_thuc_hien, x: r.hanh_dong
    }));

    const stEl = document.getElementById('db-status');
    if (stEl) stEl.textContent = '🟢 Đã kết nối PostgreSQL';
    if (uid) render();
  } catch (err) {
    console.error(err);
    const stEl = document.getElementById('db-status');
    if (stEl) stEl.textContent = '🔴 Lỗi kết nối CSDL';
    T('Không thể tải dữ liệu từ CSDL: ' + err.message);
  }
}

if (sb) {
  // 1. Nhật ký & Thông báo
  window.L = async function (t) {
    const row = { thoi_gian: now(), nguoi_thuc_hien: uid ? me().n : 'Hệ thống', hanh_dong: t };
    s.logs.unshift({ t: row.thoi_gian, w: row.nguoi_thuc_hien, x: row.hanh_dong });
    await sb.from('nhat_ky_he_thong').insert(row);
  };

  window.nt = async function (to, x) {
    const ids = [].concat(to);
    if (!ids.length) return;
    const rows = ids.map(i => ({
      ma_nguoi_nhan: i, noi_dung: x, loai: 'HE_THONG', da_doc: false, ngay_tao: now()
    }));
    const { data } = await sb.from('thong_bao').insert(rows).select();
    if (data) {
      data.forEach(r => s.notis.unshift({ id: r.ma_thong_bao, to: r.ma_nguoi_nhan, x: r.noi_dung, t: r.ngay_tao, rd: 0 }));
      if (uid) $('#bd').textContent = s.notis.filter(n => n.to == uid && !n.rd).length || '';
    }
  };

  const origVN = V.N;
  V.N = () => origVN().replace("s.notis.forEach(n=>n.to==uid&&(n.rd=1));render()", "markAllRead()");
  V.U5 = V.N;
  window.markAllRead = async function () {
    s.notis.forEach(n => { if (n.to == uid) n.rd = 1; });
    render();
    await sb.from('thong_bao').update({ da_doc: true }).eq('ma_nguoi_nhan', uid);
  };

  // 2. Đăng ký & Quản lý tài khoản (Admin)
  window.regis = async function () {
    const n = val('gn'), e = raw('ge').toLowerCase(), t = raw('gt'), p = raw('gp');
    if (!n || !/^\S+@\S+\.\S+$/.test(e) || !/^\d{9,11}$/.test(t)) return T('Nhập đủ họ tên, email và số điện thoại hợp lệ');
    if (p.length < 6) return T('Mật khẩu tối thiểu 6 ký tự');
    if (s.users.some(u => u.e == e)) return T('Email đã được đăng ký');

    const { data, error } = await sb.from('nguoi_dung').insert({
      ho_ten: n, email: e, mat_khau: p, vai_tro: 'uv', phong_ban: '', so_dien_thoai: t, bi_khoa: false, danh_sach_cv: []
    }).select().single();
    if (error) return T('Lỗi đăng ký: ' + error.message);

    s.users.push({ id: data.ma_nguoi_dung, n, e, p, r: 'uv', d: '', t, addr: '', l: 0, cvs: [] });
    s.reg = 0; lform(); $('#lu').value = e; $('#lp').value = p;
    T('Đăng ký thành công. Hãy đăng nhập');
  };

  window.saveU = async function () {
    const n = val('un'), e = raw('ue').toLowerCase(), r = $('#ur').value, d = $('#ud').value;
    if (!n || !/^\S+@\S+\.\S+$/.test(e)) return T('Nhập họ tên và email đúng định dạng');
    if (s.users.some((u, i) => u.e == e && i != s.edit)) return T('Email đã tồn tại');

    if (s.edit >= 0) {
      const u = s.users[s.edit];
      const { error } = await sb.from('nguoi_dung').update({ ho_ten: n, email: e, vai_tro: r, phong_ban: d }).eq('ma_nguoi_dung', u.id);
      if (error) return T('Lỗi: ' + error.message);
      Object.assign(u, { n, e, r, d });
      s.edit = -1;
      await L('Sửa tài khoản ' + e);
    } else {
      const { data, error } = await sb.from('nguoi_dung').insert({
        ho_ten: n, email: e, mat_khau: '123456', vai_tro: r, phong_ban: d, bi_khoa: false, danh_sach_cv: []
      }).select().single();
      if (error) return T('Lỗi: ' + error.message);
      s.users.push({ id: data.ma_nguoi_dung, n, e, p: '123456', r, d, t: '', addr: '', l: 0, cvs: [] });
      await L('Cấp tài khoản ' + e);
    }
    T('Đã lưu tài khoản vào CSDL'); render();
  };

  window.lockU = async function (i) {
    const u = s.users[i];
    if (u.id == uid) return T('Không thể khóa chính mình');
    u.l ^= 1;
    await sb.from('nguoi_dung').update({ bi_khoa: !!u.l }).eq('ma_nguoi_dung', u.id);
    await L((u.l ? 'Khóa ' : 'Mở khóa ') + u.e);
    T(u.l ? 'Đã khóa' : 'Đã mở khóa'); render();
  };

  window.resetU = async function (i) {
    s.users[i].p = '123456';
    await sb.from('nguoi_dung').update({ mat_khau: '123456' }).eq('ma_nguoi_dung', s.users[i].id);
    await L('Đặt lại mật khẩu ' + s.users[i].e);
    T('Đã đặt lại mật khẩu về 123456');
  };

  window.delU = async function (i) {
    const u = s.users[i];
    const { error } = await sb.from('nguoi_dung').delete().eq('ma_nguoi_dung', u.id);
    if (error) return T('Không thể xóa tài khoản đang có dữ liệu liên kết');
    await L('Xóa tài khoản ' + u.e);
    s.users.splice(i, 1); s.edit = -1;
    T('Đã xóa tài khoản'); render();
  };

  // 3. Yêu cầu tuyển dụng & Phê duyệt (TBP & Giám đốc)
  window.sendReq = async function () {
    if (!chk(['rp', 'rq'])) return;
    const q = +$('#rq').value, r = $('#rr').value;
    if (!(q > 0)) return T('Số lượng phải lớn hơn 0');
    if (r == 'Khác' && !chk(['rx'])) return;

    const payload = {
      nguoi_de_xuat: uid, vi_tri: val('rp'), so_luong: q, muc_luong_de_xuat: val('rs'),
      ly_do: r == 'Khác' ? 'Khác: ' + val('rx') : r, mo_ta: val('rd2'),
      ky_nang: val('rk'), trinh_do: val('re'), kinh_nghiem: val('rv'),
      trang_thai: 'CHO_DUYET', ngay_gui: D(0)
    };
    const { data, error } = await sb.from('yeu_cau_tuyen_dung').insert(payload).select().single();
    if (error) return T('Lỗi: ' + error.message);

    s.reqs.push({
      id: data.ma_yeu_cau, by: uid, pos: payload.vi_tri, qty: q, sal: payload.muc_luong_de_xuat,
      reason: payload.ly_do, desc: payload.mo_ta, skill: payload.ky_nang, edu: payload.trinh_do,
      exp: payload.kinh_nghiem, st: 'CHO_DUYET', rj: '', date: payload.ngay_gui
    });
    await nt(rl('gd'), `Phiếu yêu cầu tuyển dụng mới: ${payload.vi_tri} (${me().d}).`);
    await L('Gửi phiếu yêu cầu ' + payload.vi_tri);
    T('Đã gửi duyệt và lưu CSDL'); setUc('T3');
  };

  window.decide = async function (id, ok) {
    const r = RQ(id), w = ok ? '' : val('rjr');
    if (!ok && !w) return T('Vui lòng nhập lý do từ chối trước khi hoàn tất');
    const st = ok ? 'DA_DUYET' : 'TU_CHOI';
    await sb.from('yeu_cau_tuyen_dung').update({ trang_thai: st, ly_do_tu_choi: w, nguoi_duyet: uid }).eq('ma_yeu_cau', id);
    r.st = st; r.rj = w; r.ap = uid; s.rj = null;
    await nt(r.by, `📧 Phiếu "${r.pos}" đã ${ok ? 'được phê duyệt' : 'bị từ chối. Lý do: ' + w}`);
    if (ok) await nt(rl('hr'), `Yêu cầu "${r.pos}" (${U(r.by).d}) đã được duyệt, vui lòng tạo tin tuyển dụng.`);
    await L((ok ? 'Phê duyệt ' : 'Từ chối ') + 'yêu cầu ' + r.pos);
    T('Đã ' + (ok ? 'phê duyệt' : 'từ chối') + ' và gửi thông báo'); render();
  };

  // 4. Tin tuyển dụng & Hồ sơ ứng viên (HR & Ứng viên)
  window.pubJob = async function (rid) {
    if (!chk(['jt', 'jl', 'js', 'jq', 'jd', 'jm', 'jn', 'jp'])) return;
    const d = $('#jd').value;
    if (d < D(0)) return T('Hạn nộp phải từ hôm nay trở đi');
    const m = (raw('js').match(/\d+/g) || [0]).map(Number);
    const payload = {
      ma_yeu_cau: rid, tieu_de: val('jt'), mo_ta_cong_viec: val('jm'), yeu_cau: val('jn'),
      quyen_loi: val('jp'), dia_diem: val('jl'), hinh_thuc: $('#jy').value,
      muc_luong: val('js'), luong_toi_da: Math.max(...m), so_luong: +$('#jq').value || 1,
      han_nop: d, trang_thai: 'DANG_MO', nguoi_dang: uid
    };
    const { data, error } = await sb.from('tin_tuyen_dung').insert(payload).select().single();
    if (error) return T('Lỗi: ' + error.message);

    s.jobs.push({
      id: data.ma_tin, req: rid, title: payload.tieu_de, desc: payload.mo_ta_cong_viec,
      need: payload.yeu_cau, perks: payload.quyen_loi, loc: payload.dia_diem,
      type: payload.hinh_thuc, sal: payload.muc_luong, smax: payload.luong_toi_da,
      due: d, quota: payload.so_luong, st: 'DANG_MO', by: uid
    });
    s.sel = null;
    await L('Đăng tin ' + payload.tieu_de);
    T('Đã đăng tin tuyển dụng'); render();
  };

  window.ext = async function (id) {
    const j = JB(id);
    j.due = iso(new Date(Math.max(new Date(j.due), TD).getTime() + 14 * 864e5));
    j.st = 'DANG_MO';
    await sb.from('tin_tuyen_dung').update({ han_nop: j.due, trang_thai: 'DANG_MO' }).eq('ma_tin', id);
    await L('Gia hạn tin ' + j.title);
    T('Đã gia hạn đến ' + fmt(j.due)); render();
  };

  window.jst = async function (id, st) {
    JB(id).st = st;
    await sb.from('tin_tuyen_dung').update({ trang_thai: st }).eq('ma_tin', id);
    await L((st == 'DONG' ? 'Đóng' : 'Mở lại') + ' tin ' + JB(id).title);
    T(st == 'DONG' ? 'Đã đóng tin' : 'Đã mở lại tin'); render();
  };

  window.apply = async function (id) {
    if (s.apps.some(a => a.job == id && a.uv == uid && a.st != 'HUY')) return T('Bạn đã nộp hồ sơ cho tin này rồi');
    if (!chk(['as', 'ad2', 'ac', 'ae'])) return;
    if (!s.cvsel) return T('Hãy chọn hoặc tải lên CV (PDF/DOCX)');
    if (!$('#ak').checked) return T('Vui lòng tích cam kết thông tin chính xác');

    const u = me();
    const payload = {
      ma_tin: id, ma_ung_vien: uid, ho_ten: u.n, email: u.e, so_dien_thoai: u.t || '',
      file_cv: s.cvsel, muc_luong_mong_muon: val('as'), ngay_nhan_viec: raw('ad2'),
      hoc_van: val('ae'), kinh_nghiem: val('ax'), ngoai_ngu: val('al'),
      trang_thai: 'NOP', ngay_nop: D(0)
    };
    const { data, error } = await sb.from('ho_so_ung_tuyen').insert(payload).select().single();
    if (error) return T('Lỗi nộp hồ sơ: ' + error.message);

    s.apps.push({
      id: data.ma_ho_so, job: id, uv: uid, name: u.n, email: u.e, phone: u.t || '',
      cv: s.cvsel, sal: payload.muc_luong_mong_muon, start: payload.ngay_nhan_viec,
      edu: payload.hoc_van, exp: payload.kinh_nghiem, lang: payload.ngoai_ngu,
      st: 'NOP', date: payload.ngay_nop
    });
    await nt(uid, `📧 Đã nhận hồ sơ ứng tuyển "${JB(id).title}".`);
    await nt(rl('hr'), `Hồ sơ mới: ${u.n} - ${JB(id).title}.`);
    await L('Nộp hồ sơ ' + JB(id).title);
    s.job = null; T('Ứng tuyển thành công!'); setUc('U3');
  };

  window.rev = async function (id, ok) {
    const a = AP(id);
    a.st = ok ? 'OK' : 'LOAI';
    await sb.from('ho_so_ung_tuyen').update({ trang_thai: a.st }).eq('ma_ho_so', id);
    await nt(a.uv, ok ? `📧 Hồ sơ vị trí "${JB(a.job).title}" đã đạt vòng lọc.` : `📧 Rất tiếc hồ sơ vị trí "${JB(a.job).title}" chưa phù hợp.`);
    await L((ok ? 'Duyệt' : 'Từ chối') + ' hồ sơ ' + a.name);
    T(ok ? 'Đã duyệt hồ sơ' : 'Đã từ chối hồ sơ'); render();
  };

  // 5. Phỏng vấn, Đánh giá & Trúng tuyển
  window.saveIv = async function (id) {
    if (!chk(['it', 'ir', 'ic'])) return;
    const t = raw('it'), pv = +$('#ip').value, a = AP(id);
    if (new Date(t) < new Date()) return T('Không thể xếp lịch trong quá khứ');
    if (s.ivs.some(i => i.pv == pv && i.time == t && !['TCP', 'HUYL'].includes(i.st)))
      return T('Trưởng bộ phận bị trùng lịch trong khung giờ được chọn.');

    s.ivs.filter(i => i.app == id && i.st == 'DOI').forEach(i => i.st = 'HUYL');
    await sb.from('lich_phong_van').update({ trang_thai: 'HUYL' }).eq('ma_ho_so', id).eq('trang_thai', 'DOI');

    const payload = {
      ma_ho_so: id, vong_pv: val('ir'), nguoi_pv: pv, thoi_gian: t,
      hinh_thuc: $('#if').value, dia_diem: val('ic'), trang_thai: 'CXN', ghi_chu: ''
    };
    const { data, error } = await sb.from('lich_phong_van').insert(payload).select().single();
    if (error) return T('Lỗi: ' + error.message);

    s.ivs.push({ id: data.ma_lich, app: id, round: payload.vong_pv, pv, time: t, form: payload.hinh_thuc, place: payload.dia_diem, st: 'CXN', why: '' });
    a.st = 'CHO_PV';
    await sb.from('ho_so_ung_tuyen').update({ trang_thai: 'CHO_PV' }).eq('ma_ho_so', id);
    await nt(a.uv, `📧 Thư mời phỏng vấn ${payload.vong_pv} vị trí "${JB(a.job).title}" lúc ${fmt(t)}.`);
    await nt(pv, `Bạn có lịch phỏng vấn ${a.name} lúc ${fmt(t)}.`);
    await L('Xếp lịch phỏng vấn ' + a.name);
    s.ia = null; T('Đã lưu lịch và gửi thư mời'); render();
  };

  window.ivA = async function (id, ok) {
    const i = IV(id), a = AP(i.app);
    i.st = ok ? 'DXN' : 'TCP'; a.st = ok ? 'XN' : 'TCPV';
    await sb.from('lich_phong_van').update({ trang_thai: i.st }).eq('ma_lich', id);
    await sb.from('ho_so_ung_tuyen').update({ trang_thai: a.st }).eq('ma_ho_so', a.id);
    await nt(rl('hr').concat(i.pv), `${a.name} ${ok ? 'đã xác nhận' : 'từ chối'} lịch phỏng vấn ${i.round}.`);
    await L((ok ? 'Xác nhận' : 'Từ chối') + ' lịch phỏng vấn');
    T(ok ? 'Đã xác nhận tham gia' : 'Đã từ chối phỏng vấn'); render();
  };

  window.ivR = async function (id) {
    if (!chk(['rw', 'rn'])) return;
    const i = IV(id);
    i.st = 'DOI'; i.why = 'Đề xuất ' + fmt(raw('rw')) + ' - ' + val('rn'); s.rs = null;
    await sb.from('lich_phong_van').update({ trang_thai: 'DOI', ghi_chu: i.why }).eq('ma_lich', id);
    await nt(rl('hr'), `${AP(i.app).name} đề nghị đổi lịch phỏng vấn: ${i.why}`);
    await L('Đề nghị đổi lịch'); T('Đã gửi đề nghị đổi lịch tới HR'); render();
  };

  window.doneIv = async function (id) {
    IV(id).st = 'HT';
    await sb.from('lich_phong_van').update({ trang_thai: 'HT' }).eq('ma_lich', id);
    await nt(rl('hr'), `Buổi phỏng vấn ${AP(IV(id).app).name} đã hoàn thành.`);
    await L('Hoàn thành phỏng vấn');
    T('Đã hoàn thành. Có thể nhập đánh giá'); setUc('T6'); s.ie = id; render();
  };

  window.saveEv = async function (id) {
    const sc = [0, 1, 2, 3].map(k => +$('#e' + k).value), i = IV(id), a = AP(i.app), res = $('#er').value;
    const av = +(sc.reduce((p, c) => p + c, 0) / 4 * 2).toFixed(1), cmt = val('ec');

    const { data, error } = await sb.from('danh_gia_phong_van').insert({
      ma_lich: id, nguoi_danh_gia: uid, diem_chi_tiet: sc, diem_so: av, nhan_xet: cmt, ket_qua_de_xuat: res
    }).select().single();
    if (error) return T('Lỗi: ' + error.message);

    s.evals.push({ id: data.ma_danh_gia, iv: id, by: uid, sc, avg: av, cmt, res });
    if (res == 'fail') {
      a.st = 'LOAI';
      await sb.from('ho_so_ung_tuyen').update({ trang_thai: 'LOAI' }).eq('ma_ho_so', a.id);
      await nt(a.uv, `📧 Cảm ơn bạn đã quan tâm. Rất tiếc hồ sơ vị trí "${JB(a.job).title}" chưa phù hợp ở vòng này.`);
    } else if (res == 'pass') {
      a.st = 'PV_DAT';
      await sb.from('ho_so_ung_tuyen').update({ trang_thai: 'PV_DAT' }).eq('ma_ho_so', a.id);
    }
    await nt(rl('hr'), `Đánh giá phỏng vấn ${a.name}: ${av}/10.`);
    await L('Đánh giá phỏng vấn ' + a.name);
    s.ie = null; T('Đã lưu đánh giá: ' + av + '/10'); render();
  };

  window.offer = async function (id) {
    if (!chk(['os', 'od', 'ob'])) return;
    const a = AP(id);
    a.offer = { sal: val('os'), start: raw('od'), due: raw('ob') };
    a.offerAt = D(0); a.st = 'TRUNG'; s.sel = null;
    await sb.from('ho_so_ung_tuyen').update({ thong_tin_offer: a.offer, ngay_offer: a.offerAt, trang_thai: 'TRUNG' }).eq('ma_ho_so', id);
    await nt(a.uv, `📧 Chúc mừng! Thư mời nhận việc vị trí "${JB(a.job).title}": lương ${a.offer.sal}, bắt đầu ${fmt(a.offer.start)}.`);
    await nt(rl('tp'), `${a.name} trúng tuyển vị trí ${JB(a.job).title}.`);
    await L('Gửi thư mời nhận việc ' + a.name);
    T('Đã gửi thư mời nhận việc'); render();
  };

  window.rej = async function (id) {
    const a = AP(id);
    a.st = 'LOAI'; s.sel = null;
    await sb.from('ho_so_ung_tuyen').update({ trang_thai: 'LOAI' }).eq('ma_ho_so', id);
    await nt(a.uv, `📧 Cảm ơn bạn đã tham gia phỏng vấn. Rất tiếc chúng tôi chưa thể mời bạn nhận việc vị trí "${JB(a.job).title}".`);
    await L('Gửi thư từ chối ' + a.name);
    T('Đã gửi thư từ chối'); render();
  };

  window.ans = async function (id, ok) {
    const a = AP(id);
    a.st = ok ? 'NHAN' : 'TCV';
    await sb.from('ho_so_ung_tuyen').update({ trang_thai: a.st }).eq('ma_ho_so', id);
    await nt(rl('hr'), `${a.name} đã ${ok ? 'chấp nhận' : 'từ chối'} thư mời nhận việc.`);
    await L(ok ? 'Chấp nhận offer' : 'Từ chối offer');
    T(ok ? 'Đã chấp nhận. HR sẽ liên hệ về giấy tờ' : 'Đã từ chối thư mời'); render();
  };

  window.docT = async function (id, k) {
    const a = AP(id);
    a.docs[k] ^= 1;
    await sb.from('ho_so_ung_tuyen').update({ giay_to: a.docs }).eq('ma_ho_so', id);
    if (a.docs.every(x => x)) await nt(rl('hr'), `${a.name} đã hoàn tất giấy tờ và ký hợp đồng.`);
    await L('Cập nhật giấy tờ ' + a.name); render();
  };

  window.mkEmp = async function (id) {
    const a = AP(id);
    a.emp = 1;
    const row = { ho_ten: a.name, vi_tri: JB(a.job).title, phong_ban: ad(a), ngay_vao_lam: a.offer.start };
    await sb.from('ho_so_ung_tuyen').update({ da_tao_nhan_vien: true }).eq('ma_ho_so', id);
    await sb.from('nhan_vien').insert(row);
    s.emps.push({ n: row.ho_ten, p: row.vi_tri, d: row.phong_ban, s: row.ngay_vao_lam });
    await L('Tạo hồ sơ nhân viên ' + a.name);
    T('Đã tạo hồ sơ nhân viên mới'); render();
  };

  window.cancel = async function (id) {
    const a = AP(id);
    a.st = 'HUY';
    s.ivs.filter(i => i.app == id && ['CXN', 'DXN'].includes(i.st)).forEach(i => i.st = 'HUYL');
    s.cf = null;
    await sb.from('ho_so_ung_tuyen').update({ trang_thai: 'HUY' }).eq('ma_ho_so', id);
    await sb.from('lich_phong_van').update({ trang_thai: 'HUYL' }).eq('ma_ho_so', id).in('trang_thai', ['CXN', 'DXN']);
    await nt(rl('hr'), `${a.name} đã hủy ứng tuyển ${JB(a.job).title}.`);
    await L('Hủy ứng tuyển'); T('Đã hủy ứng tuyển'); render();
  };

  // 6. Hồ sơ cá nhân & CV của Ứng viên
  window.saveP = async function () {
    if (!chk(['pn', 'pt'])) return;
    if (!/^\d{9,11}$/.test(raw('pt'))) return T('Số điện thoại phải gồm 9-11 chữ số');
    const n = val('pn'), t = val('pt'), addr = val('pa');
    await sb.from('nguoi_dung').update({ ho_ten: n, so_dien_thoai: t, dia_chi: addr }).eq('ma_nguoi_dung', uid);
    Object.assign(me(), { n, t, addr });
    await L('Cập nhật hồ sơ cá nhân'); T('Đã cập nhật thông tin'); render();
  };

  window.chgP = async function () {
    const u = me(), a = raw('p1'), b = raw('p2'), c = raw('p3');
    if (a != u.p) return T('Mật khẩu hiện tại không đúng');
    if (b.length < 6) return T('Mật khẩu mới tối thiểu 6 ký tự');
    if (b != c) return T('Mật khẩu mới không khớp phần xác nhận');
    await sb.from('nguoi_dung').update({ mat_khau: b }).eq('ma_nguoi_dung', uid);
    u.p = b; await L('Đổi mật khẩu'); T('Đã đổi mật khẩu'); render();
  };

  const origPickCV = window.pickCV;
  window.pickCV = async function (el, add) {
    origPickCV(el, add);
    await sb.from('nguoi_dung').update({ danh_sach_cv: me().cvs }).eq('ma_nguoi_dung', uid);
  };

  window.u_cv = async function (i) {
    me().cvs.splice(i, 1);
    await sb.from('nguoi_dung').update({ danh_sach_cv: me().cvs }).eq('ma_nguoi_dung', uid);
    T('Đã xóa CV'); render();
  };

  // Tải dữ liệu ngay khi mở trang
  loadFromDB();
}