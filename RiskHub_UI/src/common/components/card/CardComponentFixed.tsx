import AddIcon from "@mui/icons-material/Add";
import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  ListItemText,
  MenuItem,
  Select,
  SelectChangeEvent
} from "@mui/material";
import Checkbox from "@mui/material/Checkbox";
import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { RootState } from "../../../store/store";
import { containerDataSourceHelper } from "../../../utils/containerDataSourceHelper";
import { gridCurdOperationHelper } from "../../../utils/gridCurdOperationHelper";
import { MuiBox } from "../box/MuiBox";
import { MuiButton } from "../button/MuiButton";
import MuiFloatingButton from "../button/MuiFloatingButton";
import { MuiTypography } from "../typography/MuiTypography";
import { MuiCard } from "./MuiCard";
import { MuiCardContent } from "./MuiCardContent";
import { cardComponentFixedType } from "../../types/cardType";


const CardComponentFixed: React.FC<cardComponentFixedType> = (props) => {
  const {
    isModuleHaveFilter,
    noOfCards,
    effDate = null,
  } = props;

  useSelector(
    (state: RootState) => state.dataSourceDetails
  );

  const [errorWhileDataFetching, setErrorWhileDataFetching] =
    useState<any>(null);
  const [cardDetailsData, setCardDetailsData] = useState<any>(undefined);
  const [isCardsSelected, setIsCardsSelected] = useState<boolean>(false);
  //DialogBox
  const [isCardSelectionBoxOpen, setIsCardSelectionBoxOpen] =
    useState<boolean>(false);
  const [cardContentList, setCardContentList] = React.useState<string[]>([]);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  useEffect(() => {
    fetchPieChartData();
  }, [effDate]);

  const fetchPieChartData = async () => {
      try {
        const todaysDate = new Date().toISOString().split("T")[0];
        const data = await containerDataSourceHelper(
          "Card",
          "",
          isModuleHaveFilter
            ? `cards/get_card_values/?eff_date=${effDate}`
            : `cards/get_card_values/?eff_date=${todaysDate}`
        );
        console.log("Card Data", data);
        if (data === undefined || data === null || typeof data === "string") {
          setErrorWhileDataFetching(data);
          return;
        }
        if (data.length <= 0 || data.length < noOfCards) {
          setErrorWhileDataFetching("No data found !!!");
          return;
        }

        console.log(
          "setIsCardsSelected",
          data.filter((detail) => detail.isselected).length === noOfCards
            ? true
            : false
        );
        setIsCardsSelected(
          data.filter((detail) => detail.isselected).length === noOfCards
            ? true
            : false
        );
        var selectedCardList: string[] = data
          .filter((detail) => detail.isselected)
          .map((d) => d.cardId);
        console.log("selectedCardList", selectedCardList);
        setCardContentList(selectedCardList);
        setCardDetailsData(data);
      } catch (error) {
        console.error("Error fetching data:", error);
        setErrorWhileDataFetching(error);
      }
    };
  const handleChange = (event: SelectChangeEvent<typeof cardContentList>) => {
    const {
      target: { value },
    } = event;
    setCardContentList(typeof value === "string" ? value.split(",") : value);
  };
  const handleSubmitBtnClick = async () => {
    console.log("handleSubmitBtnClick", cardContentList);
    setErrorMessage(null);
    if (cardContentList.length < noOfCards) {
      setErrorMessage(`Please select ${noOfCards} card content.`);
      return;
    }
    const selectedCardFromMenu = {
      card_ids: cardContentList,
    };
    const result = await gridCurdOperationHelper(
      "",
      "cards/bulk_update_is_selected/",
      "Add",
      selectedCardFromMenu,
      ""
    );
    if (result) {
      const data = await containerDataSourceHelper(
        "Card",
        "",
        "cards/get_card_values/?eff_date=2025-02-28"
      );

      if (data === undefined || data === null || typeof data === "string") {
        setErrorWhileDataFetching(data);
        return;
      }
      if (data.length <= 0 || data.length < noOfCards) {
        setErrorWhileDataFetching("No data found !!!");
        return;
      }

      setIsCardsSelected(
        data.filter((detail) => detail.is_selected).length === noOfCards
          ? true
          : false
      );
      setCardDetailsData(data);
    }
    setIsCardSelectionBoxOpen(false);
  };

  return (
    <>
      {errorWhileDataFetching === null ? (
        <>
          <div
            style={{
              height: "100%",
              width: "100%",
              display: "flex",
              flexDirection: "column",
              position: "relative",
            }}
          >
            <MuiFloatingButton onClick={() => setIsCardSelectionBoxOpen(true)}>
              <AddIcon sx={{ height: "100%", display: "flex" }} />
            </MuiFloatingButton>
            <MuiBox
              sx={{
                flexGrow: 1,
                display: "flex",
                flexDirection: "row",
                justifyContent: "center",
                alignItems: "stretch",
                margin: "5px",
              }}
            >
              {isCardsSelected
                ? cardDetailsData
                    .filter((detail) => detail.isselected)
                    .map((cardData, index) => (
                      <MuiCard
                        key={"Card" + index}
                        sx={{
                          flex: "1 1 auto",
                          width: "100%",
                          backgroundColor: cardData.backgroundColor,
                          color: cardData.font_color,
                          minHeight: "0px",
                          maxHeight: "100%",
                          margin: "2px",
                          display: "flex",
                          justifyContent: "center",
                          alignItems: "center",
                        }}
                      >
                        <MuiCardContent
                          sx={{
                            padding: "0px !important",
                            width: "100%",
                            height: "100%",
                            display: "flex",
                            justifyContent: "center",
                            alignItems: "center",
                          }}
                        >
                          <MuiBox>
                            <MuiTypography
                              variant="body1"
                              component="div"
                              sx={{
                                textAlign: "center",
                                fontWeight: 545,
                                color: cardData.font_color,
                              }}
                            >
                              {cardData.title}
                            </MuiTypography>
                            <MuiTypography
                              variant="body2"
                              sx={{
                                textAlign: "center",
                                paddingTop: "5px",
                                fontWeight: 545,
                                color: cardData.font_color,
                              }}
                            >
                              {cardData.value}
                            </MuiTypography>
                          </MuiBox>
                        </MuiCardContent>
                      </MuiCard>
                    ))
                : Array.from({ length: noOfCards }, (_, i) => {
                    const card = cardDetailsData?.[i] || {
                      card_title: "N/A",
                      card_value: "N/A",
                    };

                    return (
                      <MuiCard
                        key={"Card" + i} // Unique key for each card
                        sx={{
                          width: "100%",
                          backgroundColor: card.backgroundColor,
                          height: "100%",
                          margin: "2px",
                          display: "flex",
                          justifyContent: "center",
                          alignItems: "center",
                        }}
                      >
                        <MuiCardContent
                          sx={{
                            display: "flex",
                            justifyContent: "center",
                            alignItems: "center",
                            padding: "0px !important",
                          }}
                        >
                          <MuiBox>
                            <MuiTypography
                              variant="body1"
                              component="div"
                              sx={{
                                textAlign: "center",
                                fontWeight: 545,
                                color: card.font_color,
                              }}
                            >
                              {card.title}
                            </MuiTypography>
                            <MuiTypography
                              variant="body2"
                              sx={{
                                textAlign: "center",
                                paddingTop: "5px",
                                fontWeight: 545,
                                color: card.font_color,
                              }}
                            >
                              {card.value}
                            </MuiTypography>
                          </MuiBox>
                        </MuiCardContent>
                      </MuiCard>
                    );
                  })}
            </MuiBox>
          </div>
          {/* </MuiBox> */}
          <Dialog
            open={isCardSelectionBoxOpen}
            onClose={() => setIsCardSelectionBoxOpen(false)}
            sx={{
              "& .MuiDialog-paper": {
                width: "500px",
                height: "225px", // You can set specific dimensions
                maxWidth: "1100px", // Optional: Set max width
                //maxHeight: "400px", // Optional: Set max height
              },
            }}
          >
            <DialogTitle sx={{ fontWeight: "540" }}>
              Select Card Content
            </DialogTitle>
            <DialogContent sx={{ paddingTop: "5px !important" }}>
              <MuiTypography>Card Content</MuiTypography>
              <Select
                size="small"
                margin="dense"
                id="cardContent"
                fullWidth
                multiple
                value={cardContentList}
                onChange={handleChange}
                error={errorMessage != null}
                renderValue={(selected) => {
                  return selected
                    .map((id) => {
                      const foundCard = cardDetailsData.find(
                        (card) => Number(card.cardId) === Number(id)
                      );

                      return foundCard?.title || "Unknown";
                    })
                    .join(", ");
                }}
                sx={{
                  ".MuiInputBase-root": {
                    height: "50px !important",
                  },
                  ".MuiSelect-select": {
                    padding: "8px 8px",
                    fontSize: "0.75rem", // Reduce font size
                    height: "10px !important",
                    paddingLeft: "14px",
                    minHeight: "1.3100em !important",
                  },
                  margin: "0px !important",
                }}
              >
                <MenuItem disabled value="null">
                  <em>Card Content</em>
                </MenuItem>
                {cardDetailsData?.map((name) => (
                  <MenuItem
                    key={name.cardId}
                    value={name.cardId}
                    disabled={
                      cardContentList.length >= noOfCards &&
                      !cardContentList.includes(name.cardId)
                    }
                  >
                    <Checkbox checked={cardContentList.includes(name.cardId)} />
                    <ListItemText primary={name.title} />
                  </MenuItem>
                ))}
              </Select>
              {errorMessage != null && (
                <p style={{ color: "red", margin: "0px", fontSize: "0.70rem" }}>
                  {errorMessage}
                </p>
              )}
            </DialogContent>
            <DialogActions sx={{ marginRight: "10px" }}>
              <MuiButton variant="contained" onClick={handleSubmitBtnClick}>
                Apply
              </MuiButton>
              <MuiButton
                variant="contained"
                onClick={() => setIsCardSelectionBoxOpen(false)}
              >
                Cancel
              </MuiButton>
            </DialogActions>
          </Dialog>
        </>
      ) : (
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            color: "red",
          }}
        >
          <MuiTypography>{errorWhileDataFetching}</MuiTypography>
        </div>
      )}
    </>
  );
};

export default CardComponentFixed;
