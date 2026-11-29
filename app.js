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
  const sidoSelect = document.getElementById("sidoSelect");
  const sigunguSelect = document.getElementById("sigunguSelect");
  const dongSelect = document.getElementById("dongSelect");
  const experienceGroup = document.getElementById("experienceGroup");
  const levelSubWrap = document.getElementById("levelSubWrap");
  const openLevelSelect = document.getElementById("openLevel");
  const clubLevelSelect = document.getElementById("clubLevel");
  const newMemberReferralWrap = document.getElementById("newMemberReferralWrap");
  const referralSelect = document.getElementById("referral");
  const referralDetailWrap = document.getElementById("referralDetailWrap");
  const referralDetailInput = document.getElementById("referralDetail");
  const lessonWantInput = document.getElementById("lessonWant");
  const lessonDetailWrap = document.getElementById("lessonDetailWrap");
  const lessonTimeGroup = document.getElementById("lessonTimeGroup");
  const lessonDayGroup = document.getElementById("lessonDayGroup");
  const lessonDayHint = document.getElementById("lessonDayHint");
  const lessonCoachHint = document.getElementById("lessonCoachHint");
  const activeTimeGroup = document.getElementById("activeTimeGroup");
  const memoBadge = document.getElementById("memoBadge");
  const memoInput = document.getElementById("memo");
  const memoHint = document.getElementById("memoHint");
  const privacyAgreeInput = document.getElementById("privacyAgree");

  const btnTogglePrivacy = document.getElementById("btnTogglePrivacy");
  const privacyDetail = document.getElementById("privacyDetail");

  const pickerModal = document.getElementById("pickerModal");
  const pickerTitle = document.getElementById("pickerTitle");
  const pickerList = document.getElementById("pickerList");
  const btnClosePicker = document.getElementById("btnClosePicker");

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
    if (config.memoPlaceholder) {
      memoInput.placeholder = config.memoPlaceholder;
    }

    // 탁구 경력(구력) 3열 버튼 렌더링 및 부수 영역 연동
    const experiences = Array.isArray(config.experiences) && config.experiences.length > 0
      ? config.experiences
      : ["입문", "1년 미만", "1~3년", "3~5년", "5~10년", "10년 이상"];
    const beginnerSet = new Set(
      Array.isArray(config.beginnerExperiences) && config.beginnerExperiences.length > 0
        ? config.beginnerExperiences
        : ["입문"]
    );

    function isBeginnerExp(val) {
      return beginnerSet.has(val) || /^입문/.test(String(val || "").trim());
    }

    experienceGroup.innerHTML = "";
    experiences.forEach((expText) => {
      const label = document.createElement("label");
      label.className = "segment-option";

      const radio = document.createElement("input");
      radio.type = "radio";
      radio.name = "experience";
      radio.value = expText;
      radio.addEventListener("change", () => {
        clearFieldError("experience");
        clearFieldError("level");
        if (isBeginnerExp(expText)) {
          levelSubWrap.classList.add("hidden");
          if (window.__clearLevelTypeSelection) {
            window.__clearLevelTypeSelection();
          }
          const newMemberRadio = document.querySelector('input[name="memberType"][value="신규"]');
          if (newMemberRadio) {
            newMemberRadio.checked = true;
            clearFieldError("memberType");
            newMemberReferralWrap.classList.remove("hidden");
            referralSelect.focus();
          }
        } else {
          levelSubWrap.classList.remove("hidden");
          clubLevelSelect.focus();
        }
      });

      const span = document.createElement("span");
      span.textContent = expText;

      label.appendChild(radio);
      label.appendChild(span);
      experienceGroup.appendChild(label);
    });

    const openLevels = Array.isArray(config.openLevels) && config.openLevels.length > 0
      ? config.openLevels
      : ["없음", "9부", "8부", "7부", "6부", "5부", "4부", "3부", "2부", "1부"];
    const clubLevels = Array.isArray(config.clubLevels) && config.clubLevels.length > 0
      ? config.clubLevels
      : ["잘모름", "12부", "11부", "10부", "9부", "8부", "7부", "6부", "5부", "4부", "3부", "2부", "1부"];

    function populateLevelDropdown(selectEl, placeholderText, items, defaultVal) {
      selectEl.innerHTML = "";
      const placeholderOpt = document.createElement("option");
      placeholderOpt.value = "";
      placeholderOpt.disabled = true;
      placeholderOpt.textContent = placeholderText;
      selectEl.appendChild(placeholderOpt);

      items.forEach((lvl) => {
        const opt = document.createElement("option");
        opt.value = lvl;
        opt.textContent = lvl;
        selectEl.appendChild(opt);
      });

      if (defaultVal && items.includes(defaultVal)) {
        selectEl.value = defaultVal;
      } else {
        placeholderOpt.selected = true;
      }
      if (selectEl.__syncPickerUI) selectEl.__syncPickerUI();
    }

    const defaultOpenVal = openLevels.includes("없음") ? "없음" : (openLevels[0] || "");
    const defaultClubVal = clubLevels.includes("잘모름") ? "잘모름" : (clubLevels[0] || "");

    populateLevelDropdown(openLevelSelect, "오픈 부수 선택", openLevels, defaultOpenVal);
    populateLevelDropdown(clubLevelSelect, "클럽 부수 선택", clubLevels, defaultClubVal);

    window.__clearLevelTypeSelection = () => {
      openLevelSelect.value = defaultOpenVal;
      clubLevelSelect.value = defaultClubVal;
      if (openLevelSelect.__syncPickerUI) openLevelSelect.__syncPickerUI();
      if (clubLevelSelect.__syncPickerUI) clubLevelSelect.__syncPickerUI();
      clearFieldError("level");
    };

    window.__resetLevelTypeUI = () => {
      levelSubWrap.classList.add("hidden");
      window.__clearLevelTypeSelection();
    };

    // 신규 회원 선택 시 표시되는 유입경로 드롭다운 렌더링
    const defaultReferrals = [
      { label: "지인 소개 / 추천", detailPlaceholder: "추천해 주신 분 성함을 적어주세요 (선택)" },
      { label: "인터넷 검색" },
      { label: "간판 보고 방문 (인근 거주)" },
      { label: "블로그 / 인스타그램 / 유튜브" },
      { label: "당근마켓 / 동네 카페" },
      { label: "전단지 / 현수막" },
      { label: "기타", detailPlaceholder: "오시게 된 경로를 간단히 적어주세요 (선택)" }
    ];

    const rawReferrals = Array.isArray(config.referralSources) && config.referralSources.length > 0
      ? config.referralSources
      : defaultReferrals;

    const normalizedReferrals = rawReferrals
      .map((item) => {
        if (typeof item === "string") {
          const needsDetail = /지인|추천|소개|기타/.test(item);
          return {
            label: item,
            detailPlaceholder: needsDetail
              ? (/기타/.test(item)
                ? "오시게 된 경로를 간단히 적어주세요 (선택)"
                : "추천해 주신 분 성함을 적어주세요 (선택)")
              : ""
          };
        }
        return {
          label: item.label,
          detailPlaceholder: item.detailPlaceholder || ""
        };
      })
      .filter((item) => item.label && !/^기존\s*회원$/.test(item.label.trim()));

    const referralPlaceholderMap = {};
    normalizedReferrals.forEach((refItem) => {
      referralPlaceholderMap[refItem.label] = refItem.detailPlaceholder;
      const opt = document.createElement("option");
      opt.value = refItem.label;
      opt.textContent = refItem.label;
      referralSelect.appendChild(opt);
    });

    function resetReferralSubFields() {
      referralSelect.selectedIndex = 0;
      if (referralSelect.__syncPickerUI) referralSelect.__syncPickerUI();
      referralDetailWrap.classList.add("hidden");
      referralDetailInput.value = "";
      clearFieldError("referral");
    }

    document.querySelectorAll('input[name="memberType"]').forEach((radio) => {
      radio.addEventListener("change", () => {
        clearFieldError("memberType");
        if (radio.checked && radio.value === "신규") {
          newMemberReferralWrap.classList.remove("hidden");
        } else if (radio.checked) {
          newMemberReferralWrap.classList.add("hidden");
          resetReferralSubFields();
        }
      });
    });

    referralSelect.addEventListener("change", () => {
      clearFieldError("referral");
      const detailPlaceholder = referralPlaceholderMap[referralSelect.value] || "";
      if (detailPlaceholder) {
        referralDetailInput.placeholder = detailPlaceholder;
        referralDetailWrap.classList.remove("hidden");
        referralDetailInput.focus();
      } else {
        referralDetailWrap.classList.add("hidden");
        referralDetailInput.value = "";
      }
    });

    window.__resetReferralUI = () => {
      newMemberReferralWrap.classList.add("hidden");
      resetReferralSubFields();
    };

    // 레슨 희망 및 주 활동시간 다중 선택 칩 렌더링
    function renderMultiChips(container, inputName, items, onChange) {
      container.innerHTML = "";
      items.forEach((text) => {
        const label = document.createElement("label");
        label.className = "multi-chip";

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.name = inputName;
        checkbox.value = text;
        if (onChange) {
          checkbox.addEventListener("change", onChange);
        }

        const span = document.createElement("span");
        span.textContent = text;

        label.appendChild(checkbox);
        label.appendChild(span);
        container.appendChild(label);
      });
    }

    const lessonTimes = Array.isArray(config.lessonTimes) && config.lessonTimes.length > 0
      ? config.lessonTimes
      : ["오전", "오후", "저녁"];
    const lessonDays = Array.isArray(config.lessonDays) && config.lessonDays.length > 0
      ? config.lessonDays
      : ["월", "화", "수", "목", "금", "토", "일"];
    const pendingDaySet = new Set(
      Array.isArray(config.lessonPendingDays) ? config.lessonPendingDays : ["금", "토", "일"]
    );
    const pendingDayNotice = config.lessonPendingDayNotice !== undefined
      ? String(config.lessonPendingDayNotice).trim()
      : "※ 현재 정규 레슨은 월~목요일에 운영 중이며, 금·토·일 레슨은 희망 인원에 따라 추후 개설될 예정입니다.";
    if (lessonCoachHint && config.lessonCoachNotice !== undefined) {
      const coachNoticeText = String(config.lessonCoachNotice).trim();
      lessonCoachHint.textContent = coachNoticeText;
      lessonCoachHint.classList.toggle("hidden", !coachNoticeText);
    }
    const activeTimes = Array.isArray(config.activeTimes) && config.activeTimes.length > 0
      ? config.activeTimes
      : ["평일 오전", "평일 오후", "평일 저녁", "주말 오전", "주말 오후"];

    function updateLessonDayNotice() {
      if (!lessonDayHint) return;
      const hasPendingDay = Array.from(
        document.querySelectorAll('input[name="lessonDay"]:checked')
      ).some((cb) => pendingDaySet.has(cb.value));

      if (hasPendingDay && pendingDayNotice) {
        lessonDayHint.textContent = pendingDayNotice;
        lessonDayHint.classList.remove("hidden");
      } else {
        lessonDayHint.textContent = "";
        lessonDayHint.classList.add("hidden");
      }
    }

    renderMultiChips(lessonTimeGroup, "lessonTime", lessonTimes, () => clearFieldError("lesson"));
    renderMultiChips(lessonDayGroup, "lessonDay", lessonDays, () => {
      clearFieldError("lesson");
      updateLessonDayNotice();
    });
    renderMultiChips(activeTimeGroup, "activeTime", activeTimes);

    document.querySelectorAll('input[name="lessonExp"]').forEach((radio) => {
      radio.addEventListener("change", () => clearFieldError("lesson"));
    });

    function resetLessonSubFields() {
      document.querySelectorAll('input[name="lessonExp"], input[name="lessonTime"], input[name="lessonDay"]').forEach((el) => {
        el.checked = false;
      });
      updateLessonDayNotice();
      clearFieldError("lesson");
    }

    lessonWantInput.addEventListener("change", () => {
      if (lessonWantInput.checked) {
        lessonDetailWrap.classList.remove("hidden");
      } else {
        lessonDetailWrap.classList.add("hidden");
        resetLessonSubFields();
      }
    });

    window.__resetLessonUI = () => {
      lessonDetailWrap.classList.add("hidden");
      resetLessonSubFields();
    };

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
    updateMemoRequirement();
  });

  // 3. 전화번호 자동 하이픈 포맷 (기본값 010- 프리필, 수정 가능)
  function formatPhoneNumber(value) {
    const digits = value.replace(/\D/g, "").slice(0, 11);
    if (digits.startsWith("02")) {
      if (digits.length <= 2) return digits;
      if (digits.length <= 5) return `${digits.slice(0, 2)}-${digits.slice(2)}`;
      if (digits.length <= 9) return `${digits.slice(0, 2)}-${digits.slice(2, 5)}-${digits.slice(5)}`;
      return `${digits.slice(0, 2)}-${digits.slice(2, 6)}-${digits.slice(6, 10)}`;
    }
    if (digits.length < 3) return digits;
    if (digits.length === 3) {
      // 사용자가 010- 의 하이픈을 지우는 중이면 숫자 3자리만 남기고, 그 외엔 010- 유지
      return value.endsWith("-") ? `${digits}-` : digits;
    }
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

  phoneInput.addEventListener("focus", () => {
    if (!phoneInput.value.trim()) {
      phoneInput.value = "010-";
    }
    setTimeout(() => {
      const len = phoneInput.value.length;
      if (phoneInput.setSelectionRange) {
        phoneInput.setSelectionRange(len, len);
      }
    }, 0);
  });

  phoneInput.addEventListener("blur", () => {
    const val = phoneInput.value.trim();
    if (val === "010-" || val === "010") {
      phoneInput.value = "";
    }
  });

  // 입력 시 에러 표시 해제
  nameInput.addEventListener("input", () => clearFieldError("name"));
  memoInput.addEventListener("input", () => clearFieldError("memo"));
  sidoSelect.addEventListener("change", () => clearFieldError("address"));
  sigunguSelect.addEventListener("change", () => clearFieldError("address"));
  dongSelect.addEventListener("change", () => clearFieldError("address"));
  openLevelSelect.addEventListener("change", () => clearFieldError("level"));
  clubLevelSelect.addEventListener("change", () => clearFieldError("level"));
  privacyAgreeInput.addEventListener("change", () => clearFieldError("privacy"));
  document.querySelectorAll('input[name="gender"]').forEach((radio) => {
    radio.addEventListener("change", () => {
      clearFieldError("gender");
      nameInput.focus();
    });
  });

  // 모바일 키보드 Enter/완료 처리:
  // - 이름 -> 생년월일, 생년월일 -> 전화번호, 전화번호 -> 시/도 콤보박스 이동
  nameInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      birthDateInput.focus();
    }
  });

  referralDetailInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      referralDetailInput.blur();
    }
  });

  birthDateInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      phoneInput.focus();
    }
  });

  phoneInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (!dongSelect.disabled) {
        dongSelect.focus();
      } else {
        sidoSelect.focus();
      }
    }
  });

  // 커스텀 선택 팝업 (열릴 때 현재 선택된 항목을 목록 정중앙에 스크롤)
  function closePickerModal() {
    pickerModal.classList.add("hidden");
    document.body.style.overflow = "";
  }

  btnClosePicker.addEventListener("click", closePickerModal);
  pickerModal.addEventListener("click", (e) => {
    if (e.target === pickerModal) {
      closePickerModal();
    }
  });

  function openPickerForSelect(selectEl, titleText) {
    if (selectEl.disabled) return;
    pickerTitle.textContent = titleText;
    pickerList.innerHTML = "";

    let selectedOptionBtn = null;
    const currentVal = selectEl.value;

    Array.from(selectEl.options).forEach((opt) => {
      if (opt.disabled) return;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "picker-option";
      btn.setAttribute("role", "option");
      btn.textContent = opt.textContent;

      if (opt.value === currentVal && currentVal !== "") {
        btn.classList.add("is-selected");
        btn.setAttribute("aria-selected", "true");
        selectedOptionBtn = btn;
      }

      btn.addEventListener("click", () => {
        selectEl.value = opt.value;
        if (selectEl.__syncPickerUI) selectEl.__syncPickerUI();
        selectEl.dispatchEvent(new Event("change", { bubbles: true }));

        if (selectEl === sidoSelect) {
          if (!sigunguSelect.disabled && !sigunguSelect.value) {
            openPickerForSelect(sigunguSelect, "시/군/구 선택");
            return;
          }
          if (!dongSelect.disabled) {
            openPickerForSelect(dongSelect, "읍/면/동 선택");
            return;
          }
        } else if (selectEl === sigunguSelect && !dongSelect.disabled) {
          openPickerForSelect(dongSelect, "읍/면/동 선택");
          return;
        }

        closePickerModal();
        if (selectEl === clubLevelSelect) {
          openLevelSelect.focus();
        }
      });

      pickerList.appendChild(btn);
    });

    pickerModal.classList.remove("hidden");
    document.body.style.overflow = "hidden";

    requestAnimationFrame(() => {
      if (selectedOptionBtn) {
        selectedOptionBtn.scrollIntoView({ block: "center" });
      } else {
        pickerList.scrollTop = 0;
      }
    });
  }

  function enhanceSelectWithPicker(selectEl, titleText) {
    if (!selectEl || selectEl.__pickerEnhanced) return;
    selectEl.__pickerEnhanced = true;

    const triggerBtn = document.createElement("button");
    triggerBtn.type = "button";
    triggerBtn.className = "select-input select-trigger";
    triggerBtn.setAttribute("aria-haspopup", "listbox");

    selectEl.classList.add("select-native-hidden");
    selectEl.tabIndex = -1;
    selectEl.setAttribute("aria-hidden", "true");
    selectEl.parentNode.insertBefore(triggerBtn, selectEl.nextSibling);

    function syncTriggerUI() {
      const selectedOpt = selectEl.options[selectEl.selectedIndex];
      const hasValue = Boolean(selectEl.value);
      triggerBtn.textContent = selectedOpt ? selectedOpt.textContent : titleText;
      triggerBtn.disabled = selectEl.disabled;
      triggerBtn.classList.toggle("is-placeholder", !hasValue);
      triggerBtn.classList.toggle("input-invalid", selectEl.classList.contains("input-invalid"));
    }

    selectEl.__syncPickerUI = syncTriggerUI;
    selectEl.__triggerBtn = triggerBtn;
    selectEl.focus = () => triggerBtn.focus();

    triggerBtn.addEventListener("click", () => {
      openPickerForSelect(selectEl, titleText);
    });
    selectEl.addEventListener("change", syncTriggerUI);
    syncTriggerUI();
  }

  enhanceSelectWithPicker(sidoSelect, "시/도 선택");
  enhanceSelectWithPicker(sigunguSelect, "시/군/구 선택");
  enhanceSelectWithPicker(dongSelect, "읍/면/동 선택");
  enhanceSelectWithPicker(openLevelSelect, "오픈 부수 선택");
  enhanceSelectWithPicker(clubLevelSelect, "클럽 부수 선택");
  enhanceSelectWithPicker(referralSelect, "오시게 된 경로 선택");

  // 4. 전국 시·도 / 시·군·구 / 읍·면·동 3단 콤보박스 연동
  const regionsData = window.KOREA_REGIONS || {};

  function resetSelect(selectEl, placeholderText, shouldDisable) {
    selectEl.innerHTML = "";
    const opt = document.createElement("option");
    opt.value = "";
    opt.disabled = true;
    opt.selected = true;
    opt.textContent = placeholderText;
    selectEl.appendChild(opt);
    selectEl.disabled = Boolean(shouldDisable);
    if (selectEl.__syncPickerUI) selectEl.__syncPickerUI();
  }

  function populateSido() {
    resetSelect(sidoSelect, "시/도 선택", false);
    Object.keys(regionsData).forEach((sido) => {
      const opt = document.createElement("option");
      opt.value = sido;
      opt.textContent = sido;
      sidoSelect.appendChild(opt);
    });

    const defaultSido = config.defaultSido !== undefined ? config.defaultSido : "경기도";
    const defaultSigungu = config.defaultSigungu !== undefined ? config.defaultSigungu : "용인시 기흥구";

    if (defaultSido && regionsData[defaultSido]) {
      sidoSelect.value = defaultSido;
      populateSigungu(defaultSido);
      if (defaultSigungu && regionsData[defaultSido][defaultSigungu]) {
        sigunguSelect.value = defaultSigungu;
        populateDong(defaultSido, defaultSigungu);
      }
    } else {
      resetSelect(sigunguSelect, "시/군/구 선택", true);
      resetSelect(dongSelect, "읍/면/동 선택", true);
    }
    if (sidoSelect.__syncPickerUI) sidoSelect.__syncPickerUI();
    if (sigunguSelect.__syncPickerUI) sigunguSelect.__syncPickerUI();
    if (dongSelect.__syncPickerUI) dongSelect.__syncPickerUI();
  }

  function populateDong(sido, sigungu) {
    const dongList = (regionsData[sido] && regionsData[sido][sigungu]) || [];
    resetSelect(dongSelect, "읍/면/동 선택", dongList.length === 0);
    dongList.forEach((dong) => {
      const opt = document.createElement("option");
      opt.value = dong;
      opt.textContent = dong;
      dongSelect.appendChild(opt);
    });
    if (dongSelect.__syncPickerUI) dongSelect.__syncPickerUI();
  }

  function populateSigungu(sido) {
    const sggMap = regionsData[sido] || {};
    const sggList = Object.keys(sggMap);
    resetSelect(sigunguSelect, "시/군/구 선택", sggList.length === 0);
    sggList.forEach((sgg) => {
      const opt = document.createElement("option");
      opt.value = sgg;
      opt.textContent = sgg;
      sigunguSelect.appendChild(opt);
    });

    if (sggList.length === 1) {
      // 세종특별자치시처럼 하위 시/군/구가 1개인 경우 자동 선택 후 바로 읍/면/동 표시
      sigunguSelect.value = sggList[0];
      populateDong(sido, sggList[0]);
    } else {
      resetSelect(dongSelect, "읍/면/동 선택", true);
    }
    if (sigunguSelect.__syncPickerUI) sigunguSelect.__syncPickerUI();
  }

  sidoSelect.addEventListener("change", () => {
    populateSigungu(sidoSelect.value);
  });

  sigunguSelect.addEventListener("change", () => {
    populateDong(sidoSelect.value, sigunguSelect.value);
  });

  window.__resetAddressUI = () => {
    populateSido();
  };

  populateSido();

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
      referral: referralSelect,
      memo: memoInput
    };
    if (inputMap[fieldKey]) {
      inputMap[fieldKey].classList.add("input-invalid");
      if (inputMap[fieldKey].__syncPickerUI) inputMap[fieldKey].__syncPickerUI();
    }
    if (fieldKey === "address") {
      [sidoSelect, sigunguSelect, dongSelect].forEach((sel) => {
        if (!sel.value && !sel.disabled) sel.classList.add("input-invalid");
        if (sel.__syncPickerUI) sel.__syncPickerUI();
      });
    }
    if (fieldKey === "level") {
      [openLevelSelect, clubLevelSelect].forEach((sel) => {
        if (!sel.value) sel.classList.add("input-invalid");
        if (sel.__syncPickerUI) sel.__syncPickerUI();
      });
    }
  }

  function clearFieldError(fieldKey) {
    const errorEl = document.getElementById(`${fieldKey}Error`);
    if (errorEl) errorEl.textContent = "";

    const inputMap = {
      name: nameInput,
      birthDate: birthDateInput,
      phone: phoneInput,
      referral: referralSelect,
      memo: memoInput
    };
    if (inputMap[fieldKey]) {
      inputMap[fieldKey].classList.remove("input-invalid");
      if (inputMap[fieldKey].__syncPickerUI) inputMap[fieldKey].__syncPickerUI();
    }
    if (fieldKey === "address") {
      [sidoSelect, sigunguSelect, dongSelect].forEach((sel) => {
        sel.classList.remove("input-invalid");
        if (sel.__syncPickerUI) sel.__syncPickerUI();
      });
    }
    if (fieldKey === "level") {
      [openLevelSelect, clubLevelSelect].forEach((sel) => {
        sel.classList.remove("input-invalid");
        if (sel.__syncPickerUI) sel.__syncPickerUI();
      });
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

  function isUnder14ByBirthDate(dateStr) {
    if (!validateBirthDate(dateStr)) return false;
    const [y, m, d] = dateStr.split("-").map(Number);
    const today = new Date();
    let age = today.getFullYear() - y;
    const monthDiff = today.getMonth() + 1 - m;
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < d)) {
      age--;
    }
    return age < 14;
  }

  function updateMemoRequirement() {
    const under14 = isUnder14ByBirthDate(birthDateInput.value.trim());
    if (under14) {
      memoBadge.className = "required";
      memoBadge.textContent = "*";
      memoInput.required = true;
      memoInput.placeholder = "보호자 연락처 입력 (예: 부/모 010-1234-5678)";
      memoHint.textContent = "※ 만 14세 미만 회원은 보호자 연락처를 필수로 입력해 주세요.";
      memoHint.classList.remove("hidden");
    } else {
      memoBadge.className = "optional";
      memoBadge.textContent = "(선택)";
      memoInput.required = false;
      memoInput.placeholder = config.memoPlaceholder || "예: 선수출신 및 타지역 부수(수원, 7부), 가족(홍길동) 동반 등록, 건의사항 등 자유롭게 적어주세요.";
      memoHint.textContent = "";
      memoHint.classList.add("hidden");
      clearFieldError("memo");
    }
    return under14;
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
    const sido = sidoSelect.value;
    const sigungu = sigunguSelect.value;
    const dong = dongSelect.value;
    const address = [sido, sigungu === sido ? "" : sigungu, dong].filter(Boolean).join(" ");
    const experienceRadio = document.querySelector('input[name="experience"]:checked');
    const experience = experienceRadio ? experienceRadio.value : "";
    const isBeginner = levelSubWrap.classList.contains("hidden");
    const openLevel = isBeginner ? "-" : openLevelSelect.value;
    const clubLevel = isBeginner ? "-" : clubLevelSelect.value;
    const memberTypeRadio = document.querySelector('input[name="memberType"]:checked');
    const memberType = memberTypeRadio ? memberTypeRadio.value : "";
    const referralSelected = referralSelect.value;
    const referralDetail = referralDetailInput.value.trim();
    const lessonWanted = lessonWantInput.checked;
    const lessonExpRadio = document.querySelector('input[name="lessonExp"]:checked');
    const lessonExp = lessonExpRadio ? lessonExpRadio.value : "";
    const selectedLessonTimes = Array.from(
      document.querySelectorAll('input[name="lessonTime"]:checked')
    ).map((cb) => cb.value);
    const selectedLessonDays = Array.from(
      document.querySelectorAll('input[name="lessonDay"]:checked')
    ).map((cb) => cb.value);
    const selectedActiveTimes = Array.from(
      document.querySelectorAll('input[name="activeTime"]:checked')
    ).map((cb) => cb.value);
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
      setFieldError("birthDate", "생년월일 숫자 8자리(예: 1992-03-09)를 정확히 입력해 주세요.");
      firstInvalidEl = firstInvalidEl || birthDateInput;
    }

    if (!validatePhone(phone)) {
      setFieldError("phone", "올바른 전화번호(예: 010-1234-5678)를 입력해 주세요.");
      firstInvalidEl = firstInvalidEl || phoneInput;
    }

    if (!sido || !sigungu || !dong) {
      setFieldError("address", "거주지 주소(시·도 / 시·군·구 / 읍·면·동)를 모두 선택해 주세요.");
      firstInvalidEl = firstInvalidEl || (!sido ? sidoSelect : (!sigungu ? sigunguSelect : dongSelect));
    }

    if (!experience) {
      setFieldError("experience", "탁구 경력을 선택해 주세요.");
      firstInvalidEl = firstInvalidEl || document.querySelector('input[name="experience"]');
    } else if (!isBeginner && (!openLevel || !clubLevel)) {
      setFieldError("level", "오픈 부수와 클럽 부수를 모두 선택해 주세요.");
      firstInvalidEl = firstInvalidEl || (!openLevel ? openLevelSelect : clubLevelSelect);
    }

    if (!memberType) {
      setFieldError("memberType", "회원 구분(기존 / 신규)을 선택해 주세요.");
      firstInvalidEl = firstInvalidEl || document.querySelector('input[name="memberType"]');
    } else if (memberType === "신규" && !referralSelected) {
      setFieldError("referral", "오시게 된 경로를 선택해 주세요.");
      firstInvalidEl = firstInvalidEl || referralSelect;
    }

    if (lessonWanted && !lessonExp) {
      setFieldError("lesson", "레슨 받은 경험 유무(있음 / 없음)를 선택해 주세요.");
      firstInvalidEl = firstInvalidEl || document.querySelector('input[name="lessonExp"]');
    }

    if (isUnder14ByBirthDate(birthDate) && !memoInput.value.trim()) {
      setFieldError("memo", "만 14세 미만 회원은 보호자 연락처를 입력해 주세요.");
      firstInvalidEl = firstInvalidEl || memoInput;
    }

    if (!privacyAgree) {
      setFieldError("privacy", "개인정보 수집 및 이용에 동의해 주세요.");
      firstInvalidEl = firstInvalidEl || privacyAgreeInput;
    }

    if (firstInvalidEl) {
      firstInvalidEl.focus();
      return null;
    }

    let referralValue = "-";
    if (memberType === "신규") {
      referralValue = referralDetail
        ? `${referralSelected} (${referralDetail})`
        : referralSelected;
    }

    let lessonValue = "-";
    if (lessonWanted) {
      const lessonParts = [`경험 ${lessonExp}`];
      if (selectedLessonTimes.length > 0) {
        lessonParts.push(selectedLessonTimes.join(", "));
      }
      if (selectedLessonDays.length > 0) {
        lessonParts.push(selectedLessonDays.join("·"));
      }
      lessonValue = `희망 (${lessonParts.join(" / ")})`;
    }
    const activeTimeValue = selectedActiveTimes.length > 0
      ? selectedActiveTimes.join(", ")
      : "-";

    const lessonWantedValue = lessonWanted ? "희망" : "-";
    const lessonExpValue = lessonWanted ? (lessonExp === "있음" ? "O" : "X") : "-";
    const lessonTimesValue = lessonWanted && selectedLessonTimes.length > 0
      ? selectedLessonTimes.join(", ")
      : "-";
    const lessonDaysValue = lessonWanted && selectedLessonDays.length > 0
      ? selectedLessonDays.join("·")
      : "-";

    return {
      name,
      gender: genderRadio.value,
      birthDate,
      phone,
      address,
      experience,
      openLevel,
      clubLevel,
      memberType,
      referral: referralValue,
      lesson: lessonValue,
      lessonWanted: lessonWantedValue,
      lessonExp: lessonExpValue,
      lessonTimes: lessonTimesValue,
      lessonDays: lessonDaysValue,
      activeTime: activeTimeValue,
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
      ["탁구 경력", payload.experience]
    ];
    if (payload.openLevel && payload.openLevel !== "-") {
      rows.push(["오픈 부수", payload.openLevel]);
    }
    if (payload.clubLevel && payload.clubLevel !== "-") {
      rows.push(["클럽 부수", payload.clubLevel]);
    }
    rows.push(["회원 구분", payload.memberType]);
    if (payload.memberType === "신규" && payload.referral && payload.referral !== "-") {
      rows.push(["오시게 된 경로", payload.referral]);
    }
    if (payload.lesson && payload.lesson !== "-") {
      rows.push(["레슨 희망", payload.lesson]);
    }
    if (payload.activeTime && payload.activeTime !== "-") {
      rows.push(["주 활동시간", payload.activeTime]);
    }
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
    if (window.__resetAddressUI) {
      window.__resetAddressUI();
    }
    if (window.__resetLevelTypeUI) {
      window.__resetLevelTypeUI();
    }
    if (window.__resetReferralUI) {
      window.__resetReferralUI();
    }
    if (window.__resetLessonUI) {
      window.__resetLessonUI();
    }
    updateMemoRequirement();
    submitAlert.classList.add("hidden");
    successCard.classList.add("hidden");
    formCard.classList.remove("hidden");
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  initConfigUI();
})();
