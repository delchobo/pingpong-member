(function () {
  "use strict";

  const config = window.CLUB_CONFIG || {};
  const clubName = config.clubName || "OO탁구장";
  const scriptUrl = (config.scriptUrl || "").trim();

  // DOM Elements
  const demoBanner = document.getElementById("demoBanner");
  const clubTitle = document.getElementById("clubTitle");
  const clubSubtitle = document.getElementById("clubSubtitle");
  const footerClubName = document.getElementById("footerClubName");

  const formCard = document.getElementById("formCard");
  const successCard = document.getElementById("successCard");
  const memberForm = document.getElementById("memberForm");

  const nameInput = document.getElementById("name");
  const birthDateInput = document.getElementById("birthDate");
  const phoneInput = document.getElementById("phone");
  const addressInput = document.getElementById("address");
  const levelTypeGroup = document.getElementById("levelTypeGroup");
  const levelSelect = document.getElementById("level");
  const levelHint = document.getElementById("levelHint");
  const memoInput = document.getElementById("memo");
  const privacyAgreeInput = document.getElementById("privacyAgree");

  const btnSearchAddress = document.getElementById("btnSearchAddress");
  const postcodeModal = document.getElementById("postcodeModal");
  const postcodeContainer = document.getElementById("postcodeContainer");
  const btnCloseModal = document.getElementById("btnCloseModal");

  const btnTogglePrivacy = document.getElementById("btnTogglePrivacy");
  const privacyDetail = document.getElementById("privacyDetail");

  const submitAlert = document.getElementById("submitAlert");
  const btnSubmit = document.getElementById("btnSubmit");
  const btnSubmitText = document.getElementById("btnSubmitText");
  const btnSpinner = document.getElementById("btnSpinner");

  const submittedName = document.getElementById("submittedName");
  const submittedSummary = document.getElementById("submittedSummary");
  const btnResetForm = document.getElementById("btnResetForm");

  // 1. 설정값 UI 반영
  function initConfigUI() {
    document.title = `${clubName} 회원 등록`;
    clubTitle.textContent = `${clubName} 회원 등록`;
    footerClubName.textContent = clubName;

    if (config.subtitle) {
      clubSubtitle.textContent = config.subtitle;
    }
    if (config.addressPlaceholder) {
      addressInput.placeholder = config.addressPlaceholder;
    }
    if (config.memoPlaceholder) {
      memoInput.placeholder = config.memoPlaceholder;
    }

    const defaultLevelsByType = {
      "클럽": ["입문/초급", "12부", "11부", "10부", "9부", "8부", "7부", "6부", "5부", "4부", "3부", "2부", "1부"],
      "오픈": ["9부", "8부", "7부", "6부", "5부", "4부", "3부", "2부", "1부"]
    };

    const levelsByType = config.levelsByType || defaultLevelsByType;
    const levelTypes = Array.isArray(config.levelTypes) && config.levelTypes.length > 0
      ? config.levelTypes
      : Object.keys(levelsByType);
    const defaultType = levelTypes.includes(config.defaultLevelType)
      ? config.defaultLevelType
      : levelTypes[0];

    // 부수 기준 라디오 버튼 렌더링
    levelTypeGroup.innerHTML = "";
    levelTypeGroup.style.gridTemplateColumns = `repeat(${levelTypes.length}, 1fr)`;
    levelTypes.forEach((typeName) => {
      const label = document.createElement("label");
      label.className = "segment-option";

      const radio = document.createElement("input");
      radio.type = "radio";
      radio.name = "levelType";
      radio.value = typeName;
      if (typeName === defaultType) {
        radio.checked = true;
      }
      radio.addEventListener("change", () => {
        populateLevelOptions(typeName);
        clearFieldError("level");
      });

      const span = document.createElement("span");
      span.textContent = typeName;

      label.appendChild(radio);
      label.appendChild(span);
      levelTypeGroup.appendChild(label);
    });

    function populateLevelOptions(typeName) {
      const prevValue = levelSelect.value;
      const options = levelsByType[typeName] || defaultLevelsByType["클럽"];

      levelSelect.innerHTML = "";
      const placeholderOpt = document.createElement("option");
      placeholderOpt.value = "";
      placeholderOpt.disabled = true;
      placeholderOpt.textContent = `${typeName} 부수를 선택해 주세요`;
      levelSelect.appendChild(placeholderOpt);

      options.forEach((lvl) => {
        const opt = document.createElement("option");
        opt.value = lvl;
        opt.textContent = lvl;
        levelSelect.appendChild(opt);
      });

      if (prevValue && options.includes(prevValue)) {
        levelSelect.value = prevValue;
      } else {
        placeholderOpt.selected = true;
      }

      if (levelHint) {
        levelHint.textContent = typeName === "오픈"
          ? "오픈 부수 기준: 1~9부 중 선택해 주세요."
          : "클럽 부수 기준: 입문/초급 또는 1~12부 중 선택해 주세요.";
      }
    }

    window.__resetLevelTypeUI = () => populateLevelOptions(defaultType);
    populateLevelOptions(defaultType);

    const privacy = config.privacyNotice || {};
    document.getElementById("privacyPurpose").textContent =
      privacy.purpose || "회원 식별 및 탁구장 운영 안내";
    document.getElementById("privacyItems").textContent =
      privacy.items || "이름, 성별, 생년월일, 전화번호, 주소(동 단위), 탁구 부수, 비고";
    document.getElementById("privacyRetention").textContent =
      privacy.retention || "회원 탈퇴 시까지";

    if (!scriptUrl) {
      demoBanner.classList.remove("hidden");
    }
  }

  // 2. 생년월일 자동 포맷 (YYYY-MM-DD)
  function formatBirthDate(value) {
    const digits = value.replace(/\D/g, "").slice(0, 8);
    if (digits.length <= 4) return digits;
    if (digits.length <= 6) return `${digits.slice(0, 4)}-${digits.slice(4)}`;
    return `${digits.slice(0, 4)}-${digits.slice(4, 6)}-${digits.slice(6, 8)}`;
  }

  birthDateInput.addEventListener("input", (e) => {
    e.target.value = formatBirthDate(e.target.value);
    clearFieldError("birthDate");
  });

  // 3. 전화번호 자동 하이픈 포맷
  function formatPhoneNumber(value) {
    const digits = value.replace(/\D/g, "").slice(0, 11);
    if (digits.startsWith("02")) {
      if (digits.length <= 2) return digits;
      if (digits.length <= 5) return `${digits.slice(0, 2)}-${digits.slice(2)}`;
      if (digits.length <= 9) return `${digits.slice(0, 2)}-${digits.slice(2, 5)}-${digits.slice(5)}`;
      return `${digits.slice(0, 2)}-${digits.slice(2, 6)}-${digits.slice(6, 10)}`;
    }
    if (digits.length <= 3) return digits;
    if (digits.length <= 7) return `${digits.slice(0, 3)}-${digits.slice(3)}`;
    if (digits.length <= 10) {
      return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;
    }
    return `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7, 11)}`;
  }

  phoneInput.addEventListener("input", (e) => {
    e.target.value = formatPhoneNumber(e.target.value);
    clearFieldError("phone");
  });

  // 입력 시 에러 표시 해제
  nameInput.addEventListener("input", () => clearFieldError("name"));
  addressInput.addEventListener("input", () => clearFieldError("address"));
  levelSelect.addEventListener("change", () => clearFieldError("level"));
  privacyAgreeInput.addEventListener("change", () => clearFieldError("privacy"));
  document.querySelectorAll('input[name="gender"]').forEach((radio) => {
    radio.addEventListener("change", () => clearFieldError("gender"));
  });

  // 4. 카카오 우편번호 검색 (시·도 + 시·군·구 + 동·읍·면까지만 추출, 상세주소 입력 차단)
  function extractAdminDongAddress(data) {
    const sido = (data.sido || "").trim();
    const sigungu = (data.sigungu || "").trim();
    const bname1 = (data.bname1 || "").trim(); // 읍·면 지역인 경우 'OO읍' / 'OO면'
    const bname = (data.bname || "").trim();   // 동 지역인 경우 'OO동'(또는 가), 읍·면 지역인 경우 'OO리'
    const hname = (data.hname || "").trim();   // 행정동 이름

    // 읍·면(bname1)이 있으면 읍·면까지만 사용 ('리' 제외), 없으면 법정동(또는 행정동) 사용
    let town = "";
    if (bname1) {
      town = bname1;
    } else if (hname && /동$/.test(hname) && !/동$/.test(bname)) {
      town = hname;
    } else {
      town = bname || hname;
    }

    const parts = [sido, sigungu, town].filter(Boolean);
    const uniqueParts = parts.filter((item, idx) => parts.indexOf(item) === idx);
    return uniqueParts.join(" ");
  }

  function openPostcodeModal() {
    if (window.location.protocol === "file:") {
      alert(
        "로컬 파일(file://)로 열었을 때는 카카오 주소 검색 보안 정책상 검색창이 제한됩니다.\n테스트를 위해 임시 직접 입력을 허용합니다. (웹 배포 시에는 검색창으로 동·읍·면만 선택됩니다.)"
      );
      addressInput.readOnly = false;
      addressInput.classList.remove("address-readonly");
      addressInput.placeholder = "예: 서울 서초구 방배동";
      addressInput.focus();
      return;
    }

    const PostcodeConstructor =
      (window.kakao && window.kakao.Postcode) ||
      (window.daum && window.daum.Postcode);

    if (!PostcodeConstructor) {
      alert("주소 검색 서비스를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.");
      return;
    }

    postcodeModal.classList.remove("hidden");
    document.body.style.overflow = "hidden";
    postcodeContainer.innerHTML = "";

    new PostcodeConstructor({
      oncomplete: function (data) {
        const shortAddr = extractAdminDongAddress(data);
        addressInput.value = shortAddr;
        clearFieldError("address");
        closePostcodeModal();
      },
      width: "100%",
      height: "100%"
    }).embed(postcodeContainer);
  }

  function closePostcodeModal() {
    postcodeModal.classList.add("hidden");
    document.body.style.overflow = "";
  }

  btnSearchAddress.addEventListener("click", openPostcodeModal);
  addressInput.addEventListener("click", () => {
    if (addressInput.readOnly) {
      openPostcodeModal();
    }
  });
  btnCloseModal.addEventListener("click", closePostcodeModal);
  postcodeModal.addEventListener("click", (e) => {
    if (e.target === postcodeModal) {
      closePostcodeModal();
    }
  });

  // 5. 개인정보 안내 토글
  btnTogglePrivacy.addEventListener("click", () => {
    const isHidden = privacyDetail.classList.toggle("hidden");
    btnTogglePrivacy.textContent = isHidden ? "내용 보기" : "내용 접기";
    btnTogglePrivacy.setAttribute("aria-expanded", String(!isHidden));
  });

  // 6. 유효성 검사
  function setFieldError(fieldKey, message) {
    const errorEl = document.getElementById(`${fieldKey}Error`);
    if (errorEl) errorEl.textContent = message;

    const inputMap = {
      name: nameInput,
      birthDate: birthDateInput,
      phone: phoneInput,
      address: addressInput,
      level: levelSelect
    };
    if (inputMap[fieldKey]) {
      inputMap[fieldKey].classList.add("input-invalid");
    }
  }

  function clearFieldError(fieldKey) {
    const errorEl = document.getElementById(`${fieldKey}Error`);
    if (errorEl) errorEl.textContent = "";

    const inputMap = {
      name: nameInput,
      birthDate: birthDateInput,
      phone: phoneInput,
      address: addressInput,
      level: levelSelect
    };
    if (inputMap[fieldKey]) {
      inputMap[fieldKey].classList.remove("input-invalid");
    }
  }

  function validateBirthDate(dateStr) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
    const [y, m, d] = dateStr.split("-").map(Number);
    const today = new Date();
    const currentYear = today.getFullYear();
    if (y < 1900 || y > currentYear) return false;
    if (m < 1 || m > 12) return false;
    const maxDay = new Date(y, m, 0).getDate();
    if (d < 1 || d > maxDay) return false;
    const entered = new Date(y, m - 1, d);
    return entered <= today;
  }

  function validatePhone(phoneStr) {
    const digits = phoneStr.replace(/\D/g, "");
    return /^01[016789]\d{7,8}$/.test(digits) || /^0\d{8,9}$/.test(digits);
  }

  function validateForm() {
    let firstInvalidEl = null;

    const name = nameInput.value.trim();
    const genderRadio = document.querySelector('input[name="gender"]:checked');
    const birthDate = birthDateInput.value.trim();
    const phone = phoneInput.value.trim();
    const address = addressInput.value.trim();
    const levelTypeRadio = document.querySelector('input[name="levelType"]:checked');
    const levelType = levelTypeRadio ? levelTypeRadio.value : "클럽";
    const level = levelSelect.value;
    const privacyAgree = privacyAgreeInput.checked;

    if (!name || name.length < 2) {
      setFieldError("name", "이름을 정확히 입력해 주세요.");
      firstInvalidEl = firstInvalidEl || nameInput;
    }

    if (!genderRadio) {
      setFieldError("gender", "성별을 선택해 주세요.");
      firstInvalidEl = firstInvalidEl || document.querySelector('input[name="gender"]');
    }

    if (!validateBirthDate(birthDate)) {
      setFieldError("birthDate", "생년월일 숫자 8자리(예: 1975-05-12)를 정확히 입력해 주세요.");
      firstInvalidEl = firstInvalidEl || birthDateInput;
    }

    if (!validatePhone(phone)) {
      setFieldError("phone", "올바른 전화번호(예: 010-1234-5678)를 입력해 주세요.");
      firstInvalidEl = firstInvalidEl || phoneInput;
    }

    if (!address || address.length < 2) {
      setFieldError("address", "[주소 검색]을 눌러 거주하시는 동·읍·면을 선택해 주세요.");
      firstInvalidEl = firstInvalidEl || btnSearchAddress;
    }

    if (!level) {
      setFieldError("level", "탁구 부수를 선택해 주세요.");
      firstInvalidEl = firstInvalidEl || levelSelect;
    }

    if (!privacyAgree) {
      setFieldError("privacy", "개인정보 수집 및 이용에 동의해 주세요.");
      firstInvalidEl = firstInvalidEl || privacyAgreeInput;
    }

    if (firstInvalidEl) {
      firstInvalidEl.focus();
      return null;
    }

    return {
      name,
      gender: genderRadio.value,
      birthDate,
      phone,
      address,
      levelType,
      level,
      memo: memoInput.value.trim(),
      privacyAgree: "동의"
    };
  }

  // 7. 폼 전송 (Google Apps Script 연동)
  function setSubmitting(isSubmitting) {
    btnSubmit.disabled = isSubmitting;
    btnSubmitText.textContent = isSubmitting ? "등록 중입니다..." : "회원 등록하기";
    btnSpinner.classList.toggle("hidden", !isSubmitting);
  }

  function renderSuccess(payload) {
    submittedName.textContent = payload.name;

    const rows = [
      ["이름", `${payload.name} (${payload.gender})`],
      ["생년월일", payload.birthDate],
      ["전화번호", payload.phone],
      ["거주지", payload.address],
      ["탁구 부수", `${payload.levelType} · ${payload.level}`]
    ];
    if (payload.memo) {
      rows.push(["비고", payload.memo]);
    }

    submittedSummary.innerHTML = "";
    rows.forEach(([key, val]) => {
      const row = document.createElement("div");
      row.className = "summary-row";

      const keySpan = document.createElement("span");
      keySpan.className = "summary-key";
      keySpan.textContent = key;

      const valSpan = document.createElement("span");
      valSpan.className = "summary-val";
      valSpan.textContent = val;

      row.appendChild(keySpan);
      row.appendChild(valSpan);
      submittedSummary.appendChild(row);
    });

    formCard.classList.add("hidden");
    successCard.classList.remove("hidden");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  memberForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    submitAlert.classList.add("hidden");

    const payload = validateForm();
    if (!payload) return;

    setSubmitting(true);

    try {
      if (!scriptUrl) {
        // 미리보기 테스트 모드 (구글 시트 연결 전)
        await new Promise((resolve) => setTimeout(resolve, 500));
        renderSuccess(payload);
        return;
      }

      // Google Apps Script CORS 제약을 피하기 위해 text/plain JSON 바디로 POST 요청
      const response = await fetch(scriptUrl, {
        method: "POST",
        headers: {
          "Content-Type": "text/plain;charset=utf-8"
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error(`서버 응답 오류 (${response.status})`);
      }

      const result = await response.json();
      if (result && result.result === "error") {
        throw new Error(result.message || "저장 중 오류가 발생했습니다.");
      }

      renderSuccess(payload);
    } catch (err) {
      submitAlert.textContent =
        err.message || "일시적인 네트워크 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.";
      submitAlert.classList.remove("hidden");
    } finally {
      setSubmitting(false);
    }
  });

  // 추가 등록하기 버튼
  btnResetForm.addEventListener("click", () => {
    memberForm.reset();
    if (window.__resetLevelTypeUI) {
      window.__resetLevelTypeUI();
    }
    submitAlert.classList.add("hidden");
    successCard.classList.add("hidden");
    formCard.classList.remove("hidden");
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  initConfigUI();
})();
