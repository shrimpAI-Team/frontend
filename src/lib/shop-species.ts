interface SpeciesDetails {
  habitat: string;
  identification: string;
  reference: { url: string; label: string };
}

export const shopSpecies: Partial<Record<string, SpeciesDetails>> = {
  the_chan_trang: {
    habitat:
      "Tôm trưởng thành sống ngoài biển. Tôm non thường gặp ở cửa sông, đầm ven biển và rừng ngập mặn.",
    identification:
      "Thân thường trong mờ hoặc trắng xám, chân sáng màu. Màu thân có thể thay đổi theo môi trường.",
    reference: {
      label: "Hồ sơ loài của FAO",
      url: "https://www.fao.org/fishery/docs/DOCUMENT/aquaculture/CulturedSpecies/file/en/en_whitelegshrimp.htm",
    },
  },
  tom_su: {
    habitat:
      "Tôm trưởng thành sống ở đáy cát hoặc bùn ven biển. Tôm non thường xuất hiện ở cửa sông và rừng ngập mặn.",
    identification:
      "Quan sát dải sáng tối xen kẽ theo chiều ngang bụng, kết hợp với hình dạng đầu và chủy.",
    reference: {
      label: "Hồ sơ loài của FAO",
      url: "https://www.fao.org/fishery/docs/CDrom/aquaculture/I1129m/file/en/en_gianttigerprawn.htm",
    },
  },
  tom_cang_xanh: {
    habitat:
      "Tôm non sau khi biến thái và tôm trưởng thành chủ yếu sống ở nước ngọt. Ấu trùng cần môi trường nước lợ.",
    identification:
      "Cặp càng thứ hai dài và phát triển, đặc biệt dễ thấy ở con đực lớn. Một số con đực trưởng thành có càng xanh đậm.",
    reference: {
      label: "Hồ sơ loài của FAO",
      url: "https://www.fao.org/fishery/docs/DOCUMENT/aquaculture/CulturedSpecies/file/en/en_giantriverprawn.htm",
    },
  },
  tom_hum: {
    habitat:
      "Môi trường biển ven bờ. Tôm hùm bông có thể gặp ở các vùng đá và rạn.",
    identification:
      "Râu dài và cứng, thân có nhiều gai. Màu sắc và hoa văn trên vỏ khác nhau tùy loài.",
    reference: {
      label: "Thông tin loài minh họa",
      url: "https://commons.wikimedia.org/wiki/Category:Panulirus_ornatus",
    },
  },
  tom_tit: {
    habitat: "Sống ở biển. Nhiều loài trú trong hang trên nền đáy.",
    identification:
      "Thân có các đốt rõ, mắt nằm trên cuống và cặp chân trước gập lại để bắt mồi. Ảnh minh họa là Oratosquilla oratoria.",
    reference: {
      label: "Thông tin loài minh họa",
      url: "https://en.wikipedia.org/wiki/Oratosquilla_oratoria",
    },
  },
  tom_dat: {
    habitat: "Nhiều loài trong nhóm sống ở vùng biển ven bờ và cửa sông.",
    identification:
      "Thân thuôn, râu dài. Khi phân biệt các loài trong nhóm, cần xem chủy và các đường gờ trên vỏ đầu ngực.",
    reference: {
      label: "Tài liệu nhận dạng của FAO",
      url: "https://www.fao.org/4/ad468e/AD468eQC.pdf",
    },
  },
  tep_kieng: {
    habitat: "Nước ngọt. Tép có thể sống ở nhiều loại thủy vực khác nhau.",
    identification:
      "Thân nhỏ, màu đỏ đậm nhạt tùy cá thể. Loài này còn có các dạng màu khác.",
    reference: {
      label: "Hồ sơ loài của USGS",
      url: "https://nas.er.usgs.gov/queries/FactSheet.aspx?SpeciesID=2257",
    },
  },
};

export function isShopSpecies(id: string) {
  return Object.prototype.hasOwnProperty.call(shopSpecies, id);
}
